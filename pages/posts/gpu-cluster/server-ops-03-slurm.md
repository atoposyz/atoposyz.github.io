---
title: 服务器运维笔记03 作业调度与资源管理系统
date: '2026-12-07T17:20:09+08:00'
katex: true
tags:
  - Linux
  - HPC
  - GPU Cluster
categories:
  - 服务器运维笔记
---

> Slurm 是一款开源的工作负载管理器，旨在高效管理几乎任何工作负载，并在超大规模环境下提供经过验证的吞吐量。它采用由控制器、节点和分区组成的分层结构，根据策略和资源分配作业，从而优化工作负载分布，最大化集群利用率，并确保高效执行作业。—— NVIDIA

[TOC]

## SLURM 集群架构

Slurm 的使用来自用户们的真实需求。随着 NIS 和 NFS 的使用，越来越多用户使用服务器集群跑代码，但在使用时总是需要找到空闲的机器来跑程序，一个节点一个节点去查看无疑是非常不方便的。最初我选择综合所有节点的信息到一个节点，通过 frp 将节点信息展示在我架设的外部网站上。这样大家只需要打开那个网站就能查看哪些节点是空闲的。然而好景不长，随着用户数的增加和对跑代码的需求，出现了节点被占满，无节点可用的现象；甚至出现不同用户的程序在一个节点争夺资源的现象。面对这些现象，一个能自动调度作业和管理节点的系统是极其需要的。由此，我将 Slurm 引入服务器集群中。

鉴于服务器中有若干 GPU 节点和 2 个 CPU 节点，我计划将登录节点限制在 1 个 CPU 节点上，而管理节点置于另 1 个 CPU 节点上，将管理与登录分离。现在来看在使用 Slurm 的初期，这么做无疑是不妥的，因为这种情况下需要 2 个 CPU 节点均处于空闲中，不能指派CPU任务。一旦某个节点因CPU任务导致反应缓慢，会导致整个 Slurm 系统无法使用。这一问题的解决在于**要限制每个用户能调用的CPU核和内存的最大值**。用户们是得寸进尺并且不知道自己的程序会带来什么的，一旦允许申请资源，便会申请自己权限内能申请到的最多的资源。

鉴于以上教训，设置每个用户可申请资源时，除了常规的GPU资源，务必要设置好 CPU 和内存资源的使用额度。其中，非计算节点要着重控制内存、线程、CPU 使用。详见后续登录节点资源保护章节。

```mermaid
flowchart TB
    U(["<b>用户客户端</b><br/>SSH / VS Code Remote"])

    subgraph Cluster["GPU 计算集群拓扑"]
        direction TB

        subgraph Control["控制与接入层 · Slurm Control Plane"]
            direction LR
            Login["<b>login-node</b> · 登录节点<br/>代码开发 / 作业提交<br/><i>systemd + cgroup</i>"]
            Controller["<b>mgmt-node</b> · 管理节点<br/>作业调度 / 集群控制<br/><i>slurmctld</i>"]
        end

        subgraph Pool["GPU 计算节点池 · 7 × slurmd Nodes"]
            direction LR
            N1["<b>gpu-node-01</b><br/><sub>slurmd</sub>"]
            N2["<b>gpu-node-02</b><br/><sub>slurmd</sub>"]
            N3["<b>gpu-node-03</b><br/><sub>slurmd</sub>"]
            N4["<b>gpu-node-04</b><br/><sub>slurmd</sub>"]
            N5["<b>gpu-node-05</b><br/><sub>slurmd</sub>"]
            N6["<b>gpu-node-06</b><br/><sub>slurmd</sub>"]
            N7["<b>gpu-node-07</b><br/><sub>slurmd</sub>"]
        end

        subgraph Infra["共享基础设施层 · Auth & Storage"]
            direction LR
            NIS[("<b>NIS</b><br/>统一用户认证")]
            NFS[("<b>NFS</b><br/>共享文件存储")]
        end

        U ==>|"SSH"| Login
        Login ==>|"sbatch / srun"| Controller
        Controller ==>|"作业调度"| Pool

        Control -.->|"统一认证与存储"| Infra
        Pool -.->|"统一认证与存储"| Infra
    end

    classDef user fill:#F1F5F9,stroke:#334155,stroke-width:1.8px,color:#0F172A
    classDef login fill:#E0F2FE,stroke:#0284C7,stroke-width:1.8px,color:#0C4A6E
    classDef control fill:#FEF3C7,stroke:#D97706,stroke-width:1.8px,color:#78350F
    classDef poolBox fill:#F0FDF4,stroke:#16A34A,stroke-width:1.5px,stroke-dasharray: 5 3,color:#14532D
    classDef node fill:#DCFCE7,stroke:#15803D,stroke-width:1.5px,color:#14532D
    classDef infra fill:#EDE9FE,stroke:#7C3AED,stroke-width:1.8px,color:#4C1D95
    classDef clusterBox fill:#FFFFFF,stroke:#CBD5E1,stroke-width:1.5px,color:#1E293B
    classDef layerBox fill:#F8FAFC,stroke:#E2E8F0,stroke-width:1.2px,color:#334155

    class U user
    class Login login
    class Controller control
    class Pool poolBox
    class N1,N2,N3,N4,N5,N6,N7 node
    class NIS,NFS infra
    class Cluster clusterBox
    class Control,Infra layerBox
```

## SLURM 安装

首先展示整个系统的组件与依赖关系：

```mermaid
flowchart TB
    U(["<b>用户</b><br/>SSH"]) ==>|"SSH 接入"| L["<b>login-node</b> · 登录节点"]
    L ==>|"sbatch / srun / squeue"| C["<b>mgmt-node</b> · 管理节点<br/><i>slurmctld</i>"]

    C <-->|"调度与节点状态"| W1["<b>gpu-node-01</b> · 计算节点<br/><sub>slurmd</sub>"]
    C <-->|"调度与节点状态"| W2["<b>gpu-node-02</b> · 计算节点<br/><sub>slurmd</sub>"]
    C <-->|"调度与节点状态"| W3["<b>gpu-node-03..07</b> · GPU 节点组<br/><sub>slurmd</sub>"]

    W1 --> S1["<sub>slurmstepd</sub>"]
    W2 --> S2["<sub>slurmstepd</sub>"]
    W3 --> S3["<sub>slurmstepd</sub>"]

    S1 ==> J1["<b>Job</b>"]
    S2 ==> J2["<b>Job</b>"]
    S3 ==> J3["<b>Job</b>"]

    C <-->|"Accounting"| D["<b>slurmdbd</b>"]
    D <--> DB[("<b>MariaDB / MySQL</b>")]

    M["<b>MUNGE</b><br/>集群认证"] -.-> L
    M -.-> C
    M -.-> W1
    M -.-> W2
    M -.-> W3
    M -.-> D

    classDef user fill:#F1F5F9,stroke:#334155,stroke-width:1.8px,color:#0F172A
    classDef login fill:#E0F2FE,stroke:#0284C7,stroke-width:1.8px,color:#0C4A6E
    classDef control fill:#FEF3C7,stroke:#D97706,stroke-width:1.8px,color:#78350F
    classDef compute fill:#DCFCE7,stroke:#16A34A,stroke-width:1.6px,color:#14532D
    classDef step fill:#F0FDF4,stroke:#4ADE80,stroke-width:1.3px,color:#166534
    classDef job fill:#BBF7D0,stroke:#15803D,stroke-width:1.8px,color:#14532D
    classDef infra fill:#EDE9FE,stroke:#7C3AED,stroke-width:1.6px,color:#4C1D95

    class U user
    class L login
    class C control
    class W1,W2,W3 compute
    class S1,S2,S3 step
    class J1,J2,J3 job
    class M,D,DB infra
```

可以看到整个系统不仅仅是简单的上一节的拓扑逻辑，还有 **MUNGE 认证模块**和**数据库**来保存更多信息，整个系统由若干组件共同支持。其中：
- munged：负责跨节点的身份认证
- slurmctld：在管理节点负责管理整个 slurm 系统
- slurmd：在计算节点负责承接管理节点下发的任务和汇报状态
- slurmbd：数据库模块，用于记账

在安装 Slurm 之前，需要保证节点之间网络互通、主机名能够正确解析、系统时间基本同步，并保证用户的 UID 和 GID 在各节点之间一致。此前部署的 NIS 和 NFS 正好为这些需求提供了统一用户身份与共享文件系统。

### munge

尽管 nis 提供了统一的身份，slurm 仍然需要 munge 来确保不同节点通信中的身份凭证可信。

安装 munge：在所有节点安装

```bash
sudo apt update
sudo apt install -y munge libmunge2
```

munge 的密钥一般保存在 `/etc/munge/munge.key`，选择一个节点（最好是管理节点）的密钥，传输覆盖到其他节点的同位置。然后就可以启动并验证 munge 密钥：

```bash
sudo systemctl enable --now munge
sudo systemctl status munge
munge -n | unmunge
```

正常情况下状态为 `Success(0)`，然后测试跨节点认证，在管理节点执行 `munge -n | ssh $nodename unmunge`，如果均返回 `Success (0)`，说明这些节点之间的 MUNGE 认证基本正常。

### slurm

新版本 slurm 可通过官网下载可编译版本，在一个节点编译后分发给其他节点安装。安装方法可问ai. 此处不再赘述（其实是太复杂了太长了）。

## SLURM 配置

slurm 的核心配置文件一般放在 `/etc/slurm` 下，主要包括：
- `slurm.conf`，slurm 配置的大脑，它定义了整个集群的基本信息、硬件资源、节点划分、调度策略以及资源管理方式。
- `gres.conf`，GPU 等通用资源的配置文件
- `cgroup.conf`，作业资源隔离配置
- `slurmbd.conf`，数据库配置

其中 `slurm.conf` 是最重要的配置文件，一般只有一份，全集群同步，官方提供了[配置工具](https://slurm.schedmd.com/configurator.html)供初步配置。

### 基础配置与调度策略

```ini
ClusterName=lab
SlurmctldHost=ctrl-node
SlurmUser=slurm
SlurmdUser=root

AuthType=auth/munge
StateSaveLocation=/var/spool/slurmctld
SlurmdSpoolDir=/var/spool/slurmd

SchedulerType=sched/backfill
SelectType=select/cons_tres
SelectTypeParameters=CR_Core_Memory

GresTypes=gpu
```
以上配置展示了一个基础的slurm配置，其中前 4 行为集群名称、控制节点主机名及守护进程运行用户；中间 3 行为认证与状态目录，通常无需修改；随后 3 行配置回填调度与基于可跟踪资源（TRES）的细粒度分配；最后一行声明启用 gpu 类型的 GRES 资源。

### 节点与分区配置

在计算节点上用 `slurmd -C` 获取硬件信息，根据输出信息在 `slurm.conf` 中定义计算节点信息，例如：

```ini
NodeName=node1 CPUs=64 Sockets=2 CoresPerSocket=32 ThreadsPerCore=1 RealMemory=327680 Gres=gpu:b200:8 State=UNKNOWN
```

注意 `RealMemory` 不要直接设置为全部物理内存，而应该为操作系统及其他系统服务预留一定空间。

然后将计算节点划分到对应的分区中
```ini
PartitionName=superultragpu Nodes=node[1-9] Default=YES State=UP DefaultTime=1-00:00:00 MaxTime=7-00:00:00 DefCpuPerGPU=8 DefMemPerGPU=32768
```
这里为每张 GPU 默认分配 8 个 CPU 和 32 GiB 主机内存，并将作业最长运行时间设置为 7 天。

### 资源隔离

为防止单作业内存溢出拖垮整机或跨核抢占资源，需启用 cgroup 在内核层做硬隔离。

在 `slurm.conf` 中配置进程跟踪、任务亲和性/cgroup 插件与资源采样：

```ini
ProctrackType=proctrack/cgroup
TaskPlugin=task/cgroup,task/affinity

JobAcctGatherType=jobacct_gather/cgroup
JobAcctGatherFrequency=30

PrologFlags=Contain
```

然后在 `cgroup.conf` 开启核心、内存、Swap 与设备约束：
```ini
CgroupPlugin=autodetect

ConstrainCores=yes
ConstrainRAMSpace=yes
ConstrainSwapSpace=yes
ConstrainDevices=yes

AllowedRAMSpace=100
AllowedSwapSpace=0
```

通过上述配置，Slurm 可以限制受管作业实际使用的 CPU、内存及设备资源。

### GPU 配置

Slurm 管理 GPU 依赖 GRES（通用资源） 与 cgroup 设备隔离 的配合，分为三步：
1. 全局声明类型（`slurm.conf`）： 设置 `GresTypes=gpu`，让 slurmctld 识别 GPU 资源类型。
2. 声明节点卡数与型号（`slurm.conf`）： 在对应 `NodeName` 行填写 `Gres=gpu:b200:8`（表示该节点预期拥有 8 张 b200 型号 GPU），供调度器按型号与数量分配。
3. 节点自动探测硬件（`gres.conf`）： 在每个计算节点中配置：`AutoDetect=nvml`

配置完成后可以查看所有节点的 GPU 资源
```bash
sinfo -N -o "%N %G %t"
```

### 数据库配置

## 多用户资源管理

### Account 与 Association

### QoS 与用户资源配额

### 作业优先级与公平性

### 临时资源额度调整

### Reservation 与资源预约

## 计算节点访问控制

### 绕过 Slurm 使用计算资源的问题

### PAM 认证机制

### pam_slurm_adopt

### 管理员与特殊项目白名单

## 登录节点资源保护

## SLURM 集群维护
