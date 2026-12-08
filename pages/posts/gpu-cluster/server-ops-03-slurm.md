---
title: 服务器运维笔记03 作业调度与资源管理系统
date: '2026-12-07T17:20:09+08:00'
katex: true
aiDisclosure:
  enabled: true
  details: Mermaid 由ai辅助生成，配置过程由ai辅助生成和去敏处理。
tags:
  - Linux
  - HPC
  - GPU Cluster
categories:
  - 服务器运维笔记
---

> Slurm 是一款开源的工作负载管理器，旨在高效管理几乎任何工作负载，并在超大规模环境下提供经过验证的吞吐量。它采用由控制器、节点和分区组成的分层结构，根据策略和资源分配作业，从而优化工作负载分布，最大化集群利用率，并确保高效执行作业。—— NVIDIA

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

如果只安装 Slurm 的基础调度组件，就已经能够完成作业提交、资源分配和作业执行。

但是，随着用户数量增加，管理员会产生更多管理需求：
- 查询某个用户历史提交了多少任务。
- 查询作业使用了多少 CPU、GPU 和内存。
- 分析 GPU 资源的分配时间和使用效率。
- 限制单个用户最多同时获得多少张 GPU。
- 为不同用户分配不同的 QoS。
- 根据历史资源使用情况进行公平性调度。
这些需求依赖 Slurm Accounting，可以实现作业记账、资源使用记录和调度策略数据管理。

slurm通过slurmbd对数据库进行管理。

安装数据库，为slurm创建专用数据库和数据库账户，授权后完成数据库配置。然后配置 `/etc/slurm/slurmbd.conf` 和 `/etc/slurm/slurm.conf`，最后启动服务。

### 检查与验证

#### 管理节点

```bash
systemctl is-active munge
systemctl is-active mariadb
systemctl is-active slurmdbd
systemctl is-active slurmctld

scontrol ping
sacctmgr show cluster
```

#### 登录节点

```bash
sinfo
squeue
sacct
```

#### 计算节点

```bash
systemctl is-active munge
systemctl is-active slurmd

slurmd -C
sudo slurmd -G

nvidia-smi
```

#### 提交测试作业

```bash
sbatch \
    --partition=gpu \
    --gres=gpu:1 \
    --cpus-per-task=2 \
    --mem=4G \
    --time=00:05:00 \
    --wrap='hostname; nvidia-smi; sleep 30'
```

#### 查看资源分配

```bash
squeue

scontrol show job <JobID>

sacct -j <JobID> \
    --format=JobID,State,Elapsed,AllocTRES
```

## 多用户资源管理

在完成 Slurm 的基本配置后，用户已经可以通过提交作业的方式获得计算资源。然而，能够调度资源并不意味着能够合理分配资源。如果不对用户进行限制，单个用户可以通过提交大量作业占满整个集群，从而引起众怒。与此同时，不同用户的计算需求存在差异，例如普通科研实验、短时调试、论文截稿前的紧急实验以及实验室重大项目等。因此，还需要在基础作业调度之上建立一套多用户资源管理机制。

### Account 与 Association

nis用户并不等同于slurm用户。要让一个nis用户使用slurm，需要为这个用户创建slurm account
```bash
sudo sacctmgr add account research \
    Description="Research Users" \
    Organization=lab

sudo sacctmgr add user alice \
    Account=research \
    Cluster=lab
```

查看当前账户和关联：
```bash
sacctmgr show account

sacctmgr show assoc \
    format=Cluster,Account,User,Partition,QOS,DefaultQOS,GrpTRES
```

### QoS 与用户资源配额

当用户一口气提交10个作业，占用10张卡时，如果没有用户资源配额限制，那么这个用户将占用大量甚至全部GPU（当然，卡很多的话似乎10个也不是什么大数字）。解决这一问题就需要划分不同层级的资源限制。可以建立一个用于限制GPU使用数量的QoS，然后把QoS授权给用户：
```bash
sudo sacctmgr add qos gpu4
sudo sacctmgr modify qos gpu4 \
    set MaxTRESPerUser=gres/gpu=4
sudo sacctmgr modify user where name=alice \
    set qos+=gpu4
```
也可以设置默认的QoS
```bash
sudo sacctmgr modify user where name=alice \
    set DefaultQOS=gpu4
```
当然，鉴于用户可以拥有多个QoS，也可以直接在账户级别上设置限制：
```bash
sudo sacctmgr modify user where name=alice \
    set GrpTRES=gres/gpu=4
```

### 作业优先级与公平性

为了作业的公平，在大量作业中可以使用多个因子的优先级控制，而不是简单的FIFO队列。这是一个显而易见的事情，当用户和作业数很多、大家普遍排队时，应该根据作业时长、用户使用频率等因素综合排队。

$$
P_{\mathrm{job}}=P_{\mathrm{age}}+P_{\mathrm{fairshare}}+P_{\mathrm{qos}}+P_{\mathrm{partition}}+P_{\mathrm{size}}+\cdots
$$

例如如下配置文件：
```ini
PriorityType=priority/multifactor

PriorityWeightAge=1000
PriorityWeightFairshare=10000
PriorityWeightQOS=1000

PriorityMaxAge=7-0
PriorityDecayHalfLife=7-0
```
表示：
- Age：等待时间越长，通常优先级越高；
- FairShare：根据账户层级、资源份额和历史资源使用情况计算；
- QoS：为不同服务等级提供优先级贡献；
- Decay：使较早的资源使用记录逐渐降低影响<br>
的权重。

查看优先级因素命令：`sprio -l`；查看用户FairShare：`sshare -l`

### 临时资源额度调整

在实际管理中，不是所有用户始终保持相同的显卡额度。这似乎是不公平的，但是作为实验室的集群，理应向实验室高地位者倾斜资源，否则我的管理员也干不长了。例如当论文ddl临近，需要部分用户还需要大量实验，此时需要临时提高其资源使用额度。

做资源额度调整时可以创建一个高额度QoS，赋予用户。别忘了用户账户中的GrpTRES限制。

### Reservation 与资源预约

在实际管理中，由于某些用户的实验数据集、模型占用巨大，如果放在NFS中便难以快速加载；或者某些用户需要对特定GPU做深度的修改。这些需求使得部分用户需要使用特定节点和显卡。此时若将特定节点完全让给特定用户，会导致在长时间空闲时无法让普通用户使用；若不解决特定用户的问题，那也证明slurm这一套的失败。因此加入了资源预约机制，保证特定用户在特定时间使用特定资源。

由于预约功能依赖于管理员，如果每次预约都要联系管理员，由管理员预约，会增加相当大管理成本，因此设计实现了 `reserve-gpu` 工具，使得普通用户在一定规则下可以自主完成预约。

```bash
reserve-gpu create \
    --node gpu-node-01 \
    --gpus 1 \
    --start "$(date -d '+30 minutes' '+%Y-%m-%dT%H:%M')" \
    --minutes 180
```
为防止滥用预约，普通预约单次最长3小时，并且需要至少提前5分钟申请。

客观来说，预约功能仍然相当麻烦，因为这本质上是要求独占节点，目前没有更好的办法了。

## 计算节点访问控制

### 绕过 Slurm 使用计算资源的问题

在完成上述配置后，slurm基本实现了计算资源的统一管理。然而，要使大家从以往的 SSH 迁移到使用 slurm，仍然是个不小的难题。因此在过渡期中，我既开放了slurm，又保留了ssh；同时开始限制新进组的同学使用ssh。在半年的过渡期中，新进组的同学适应情况良好，也倒逼着习惯使用 ssh 的用户学习使用slurm，以减少资源使用冲突。随着 ai 的发展，大家的工作流也逐渐迁移到codex上，某种程度上也促进了slurm的使用。

由于用户确有进入对应节点做修改的需求，我尝试在部分节点上试点了「只有在节点上有作业才能进入对应节点」功能。依赖于slurm提供的用于计算节点访问控制的 PAM 模块

### pam_slurm_adopt

它主要实现两个功能：
- 拒绝没有获得对应节点作业资源的普通用户登录。
- 将授权用户的 SSH 会话及相关进程纳入 Slurm 作业的 extern step。

首先需要在 slurm.conf 中启用：
```ini
PrologFlags=Contain
ProctrackType=proctrack/cgroup
TaskPlugin=task/cgroup,task/affinity
```

然后在计算节点的 `/etc/pam.d/sshd` 的适当位置加入：
```ini
account required pam_slurm_adopt.so action_no_jobs=deny action_adopt_failure=deny action_generic_failure=deny
```

此外还需要确保 SSH 启用了 UsePAM，检查其他 PAM 模块是否提前结束账户检查，并处理 `pam_systemd` 与 `pam_slurm_adopt` 的冲突。

### 管理员与特殊项目白名单

However，管理员需要在任何时候都能进入节点，不然就不是管理员了。另外，在超高优先级的实验室项目中，不得不放行项目人员进入节点施工。这类项目需要在多个计算节点之间进行 SSH 通信，因此不能完全遵循普通用户的访问限制。因此需要一个白名单文件。在 `/etc/pam.d/sshd` 中，将白名单检查置于 `pam_slurm_adopt` 之前：
```ini
account sufficient pam_listfile.so item=user sense=allow onerr=fail file=/etc/security/slurm-adopt-admins
account required pam_slurm_adopt.so action_no_jobs=deny action_adopt_failure=deny action_generic_failure=deny
```
其中，sufficient 表示在此前没有必要检查失败的情况下，若用户匹配白名单，则直接通过 PAM 账户检查，不再执行后续的 pam_slurm_adopt；否则继续执行 Slurm 作业检查。

创建白名单文件 `/etc/security/slurm-adopt-admins`，每行填写一个允许豁免的用户名，例如：
```ini
admin
project_user
```
然后修改权限为 `root`、`600`。此后，只需修改白名单文件即可动态调整特殊用户的节点访问权限，无须重新修改 PAM 配置或重启 SSH 服务。

## 登录节点资源保护

在实际使用中，登录节点出现了登录极其缓慢，甚至无法登录的现象。经排查发现节点500G内存几乎全部被占用，系统负载超过160，IO wait 接近 96%，后来发现是某用户在登录节点加载CPU任务，过度使用内存导致的。这意味着，登录节点可能因为单个用户过量使用资源而失去服务能力，从而导致所有用户的掉线失联。因此对于登录节点（以及管理节点，总之任何可以使用CPU、内存资源的节点）都要实施用户级别的资源隔离。

对于使用 systemd 管理用户会话的 Linux 系统，通常可以通过 `user-UID.slice` 对单个用户的进程进行聚合管理。
```bash
uid=$(id -u alice)

sudo systemctl set-property "user-${uid}.slice" \
    MemoryHigh=20G \
    MemoryMax=24G \
    MemorySwapMax=1G \
    TasksMax=2048
```
除了针对特定用户进行限制，也可以通过 systemd drop-in 配置，为所有 `user-UID.slice` 设置默认资源上限。

创建 `/etc/systemd/system/user-.slice.d/50-resource-limit.conf`，添加：
```ini
[Slice]
CPUQuota=800%
MemoryHigh=20G
MemoryMax=24G
MemorySwapMax=1G
TasksMax=2048
```
然后执行 `sudo systemctl daemon-reload`

## SLURM 集群维护手册

Slurm 作为一个分布式作业调度系统，其维护不仅涉及软件本身，还涉及计算节点、网络通信、共享存储、身份认证以及数据库等多个组件。在日常使用过程中，管理员需要处理节点故障、资源调整、配置更新、软件升级等问题，同时尽可能减少维护操作对正在运行的作业的影响。

### 集群状态检查

日常维护时，可以通过以下命令快速了解整个集群的运行状态。

```bash
# 检查 Slurm 控制器是否正常响应
scontrol ping

# 查看分区及节点状态
sinfo

# 查看各节点的详细资源状态
sinfo -N -o "%N %t %G %C"

# 查看当前作业
squeue

# 查看所有异常节点及原因
sinfo -R

# 查看资源预约
scontrol show reservation
```

其中，节点常见状态如下：

| 状态 | 含义 |
|---|---|
| IDLE | 节点空闲 |
| MIXED | 节点部分资源已被分配 |
| ALLOCATED | 节点计算资源处于已分配状态 |
| DRAINING | 节点停止接收新作业，已有作业尚未结束 |
| DRAINED | 节点已停止接收作业，等待维护 |
| DOWN | 节点不可用 |
| NOT_RESPONDING | 节点未正常响应控制器 |
| INVALID_REG | 节点注册的资源与配置不匹配 |

查看指定节点的详细状态：

```bash
scontrol show node gpu-node-01
```

重点关注以下字段：

- `State`：节点状态。
- `CPUAlloc`：已分配的 CPU 数量。
- `CPUTot`：节点配置的 CPU 总数。
- `RealMemory`：Slurm 配置的节点内存容量。
- `AllocMem`：已分配的内存容量。
- `CfgTRES`：节点配置的可跟踪资源。
- `AllocTRES`：节点已经分配的可跟踪资源。
- `Reason`：节点处于异常或维护状态的原因。

### 节点维护与恢复

当某个计算节点需要进行硬件维修、驱动更新、系统升级或重启时，应该先通知 Slurm 停止向该节点分配新的作业。（虽然从没有这么干过）

将节点设置为 `DRAIN`：

```bash
sudo scontrol update \
    NodeName=gpu-node-01 \
    State=DRAIN \
    Reason="Scheduled maintenance"
```

此时 Slurm 不再向该节点分配新的作业。

查看节点上的作业：

```bash
squeue -w gpu-node-01
```

待已有作业全部结束，并确认没有 Slurm 之外的计算进程后，即可进行维护操作。

维护完成后，在计算节点上检查硬件及相关服务：

```bash
nvidia-smi

systemctl is-active munge
systemctl is-active slurmd

sudo slurmd -G
```

确认正常后，在管理节点恢复节点：

```bash
sudo scontrol update \
    NodeName=gpu-node-01 \
    State=RESUME
```

再次查看节点状态：

```bash
sinfo -N -l
```

Slurm 会尝试重新联系节点并完成注册。

整个维护流程如下：

```mermaid
flowchart LR
    A["正常运行"] --> B["DRAIN<br/>停止新作业"]
    B --> C["等待已有作业结束"]
    C --> D["节点维护"]
    D --> E["硬件与服务检查"]
    E --> F["RESUME"]
    F --> A
```

需要注意，`DRAIN` 是计划性维护的常用方式，而 `DOWN` 通常用于节点故障或不可用的情况。将运行中的节点直接设置为 `DOWN` 可能导致已有作业失败。

### 分区状态管理

除了单独管理计算节点，还可以控制整个分区的调度状态。

```bash
# 查看分区配置
scontrol show partition

# 暂停 GPU 分区的新作业调度
sudo scontrol update PartitionName=gpu State=DOWN

# 恢复 GPU 分区调度
sudo scontrol update PartitionName=gpu State=UP
```

常见分区状态如下：

| 状态 | 接受新作业提交 | 分配新作业资源 |
|---|---|---|
| UP | 是 | 是 |
| DOWN | 是 | 否 |
| DRAIN | 否 | 是，已有排队作业仍可调度 |
| INACTIVE | 否 | 否 |

上述状态变更不会主动终止已经运行的作业。

在实际管理中，如果实验室需要进行全集群维护，或者需要为不使用 Slurm 的重大分布式项目让出资源，可以暂时将 GPU 分区设置为 `DOWN`，待已有作业结束后再开展相关工作。

需要注意，如果多个分区共享相同的计算节点，仅暂停其中一个分区并不能完全阻止这些节点接收新作业。

### 配置同步与重新加载

Slurm 的主要配置文件如下：

| 配置文件 | 维护方式 |
|---|---|
| `slurm.conf` | 集群统一维护 |
| `cgroup.conf` | 根据资源隔离策略维护 |
| `gres.conf` | 根据各节点的 GPU 等硬件配置维护 |
| `slurmdbd.conf` | 在 Accounting 数据库守护进程所在节点维护 |
| `/etc/munge/munge.key` | 使用统一密钥，安全分发 |

修改配置前应首先备份。

```bash
sudo cp -a /etc/slurm \
    "/etc/slurm.bak.$(date +%Y%m%d-%H%M%S)"
```

对于采用传统配置分发方式的集群，修改管理节点的 `slurm.conf` 后，需要同步至其他使用该配置的节点。

可以通过校验和检查各节点的配置是否一致：

```bash
for node in login-node gpu-node-{01..07}; do
    echo "===== $node ====="
    ssh "$node" 'sha256sum /etc/slurm/slurm.conf'
done
```

完成配置同步后，在管理节点执行：

```bash
sudo scontrol reconfigure
```

然后检查集群状态：

```bash
scontrol ping
sinfo
squeue
```

大部分支持动态更新的配置可以通过 `scontrol reconfigure` 生效，不需要重启整个集群。

对于节点数量较多的集群，也可以考虑使用 Slurm 官方提供的 [Configless Slurm](https://slurm.schedmd.com/configless_slurm.html) 模式，由控制器统一提供配置文件，减少手动同步配置的工作量。

### 集群时间同步

Slurm 集群中，多个组件都依赖系统时间：

- MUNGE 认证凭证具有有效时间。
- Slurm 需要记录作业提交、启动及结束时间。
- Reservation 依赖准确的预约开始与结束时间。
- 多节点日志需要通过时间戳进行关联分析。

因此，各节点不仅应该使用统一的时区，还需要保证系统时间同步。时区一致并不代表系统时钟已经同步。

由于实验室服务器可能长时间处于断网状态，无法保证所有节点都能访问公网 NTP 服务器，因此更适合建立集群内部的时间同步服务。

```mermaid
flowchart TB
    NTP["Public NTP Server"]
    M["mgmt-node<br/>Chrony 时间服务器"]
    L["login-node"]
    G1["gpu-node-01"]
    G2["gpu-node-02"]
    GN["gpu-node-N"]

    NTP -.->|"联网时同步"| M
    M --> L
    M --> G1
    M --> G2
    M --> GN
```

由管理节点运行 Chrony 时间服务，其余节点统一向管理节点同步时间。必要时配置 Chrony 的本地参考时钟模式，使管理节点在无法访问上游时间源时仍然能够提供内部时间服务。

常用检查命令：

```bash
# 查看系统时间及时区
timedatectl

# 查看 Chrony 同步状态
chronyc tracking

# 查看可用时间源
chronyc sources -v

# 查看时间服务状态
systemctl status chrony
```

统一时区：

```bash
sudo timedatectl set-timezone Asia/Shanghai
```

批量检查各节点时间：

```bash
for node in mgmt-node login-node gpu-node-{01..07}; do
    echo "===== $node ====="
    ssh "$node" 'date "+%F %T %Z %z"'
done
```
在完全断网的情况下，内部时间同步可以维持各节点之间的相对时间一致性。

### Slurm 版本升级

Slurm 的升级不同于普通单机软件的升级。由于整个集群由多个守护进程组成，各组件之间存在通信协议兼容性要求，同时还涉及数据库结构和集群状态文件的更新。

升级最需要的是在保留集群状态和历史记录的情况下完成各组件的版本迁移。

首先检查当前版本：

```bash
# 当前客户端版本
scontrol --version

# 各计算节点版本
scontrol show node | grep -E 'NodeName=|Version='

# 守护进程版本
slurmctld -V
slurmdbd -V
slurmd -V
```

守护进程版本检查应在安装了相应组件的节点上执行。

在升级前，需要查阅官方 [Upgrade Guide](https://slurm.schedmd.com/upgrades.html)，确认目标版本是否支持从当前版本直接升级。跨越过多主要版本时，可能需要进行多次中间版本升级。

#### 升级顺序

推荐的升级顺序如下：

```mermaid
flowchart TB
    A["检查版本兼容性"] --> B["备份配置、数据库与状态文件"]
    B --> C["升级 slurmdbd"]
    C --> D["升级 slurmctld"]
    D --> E["升级计算节点 slurmd"]
    E --> F["升级登录节点及客户端工具"]
    F --> G["检查自定义插件与 PAM 模块"]
    G --> H["集群功能验证"]
```

其中，`slurmdbd` 应优先升级，随后升级 `slurmctld` 和计算节点上的 `slurmd`。如果条件允许，控制器和计算节点应尽可能在同一维护窗口内完成升级，减少混合版本运行的时间。

对于由源码构建的软件包，可以在单个节点编译后，将对应的软件包分发至各节点进行安装。

#### 升级期间的作业

在版本兼容且满足相关条件的情况下，Slurm 支持滚动升级，正在运行的作业不一定需要终止。

对于可靠性要求较高的集群，仍然建议选择作业较少的时间段进行升级。

#### 升级后检查

```bash
scontrol ping

sinfo

squeue

sacctmgr show cluster

scontrol show node | grep -E 'NodeName=|State=|Version='
```

随后提交测试作业，验证以下功能：

- 作业提交与调度。
- GPU、CPU 和内存资源分配。
- cgroup 资源隔离。
- 作业历史记录与 Accounting。
- QoS 与用户配额。
- Reservation 资源预约。
- PAM 计算节点访问控制。

### 数据与配置备份

Slurm 的备份不能仅包含 `/etc/slurm` 下的配置文件，还需要考虑数据库、控制器状态以及其他集群管理组件。

建议备份以下内容：

| 备份对象 | 作用 |
|---|---|
| `/etc/slurm/` | Slurm 集群配置 |
| `StateSaveLocation` | 作业队列、节点及其他控制器状态 |
| MariaDB / MySQL 数据库 | 作业历史、Account、Association、QoS 等记账数据 |
| `/etc/munge/munge.key` | 集群通信认证密钥 |
| `/etc/pam.d/sshd` | SSH 访问控制配置 |
| 自定义 PAM session 配置 | SSH 会话管理 |
| 特殊用户白名单 | 管理员与特殊项目访问权限 |
| systemd drop-in 配置 | 用户资源限制与服务配置 |
| 自定义管理脚本 | GPU 预约、用户管理及自动化运维 |

#### 控制器状态备份

通过以下命令确认控制器状态文件的位置：

```bash
scontrol show config | grep StateSaveLocation
```

对于升级前的状态备份，建议在维护窗口中正常停止 `slurmctld` 后，再备份对应目录，以保证状态文件的一致性。

#### 数据库备份

以 MariaDB 为例，可以使用 `mariadb-dump` 备份 Accounting 数据库。

```bash
sudo mariadb-dump \
    --single-transaction \
    --databases slurm_acct_db \
    > slurm_acct_db.sql
```

其中 `slurm_acct_db` 应替换为实际数据库名称。

对于升级前的正式数据库备份，应按照官方升级流程先停止 `slurmdbd`，确认写入操作已经结束后再进行备份。

备份文件应保存在权限受控的目录中，并定期验证是否能够恢复。

### 常见故障排查

Slurm 出现异常时，应首先判断故障发生在控制器、计算节点、认证系统、共享存储还是数据库，而不是直接重启所有服务。

#### 控制器无法连接

```bash
scontrol ping

systemctl status slurmctld

sudo journalctl -u slurmctld -n 100 --no-pager
```

检查管理节点是否正常运行、主机名是否能够正确解析、控制器端口是否可达，以及 MUNGE 认证是否正常。

#### 计算节点无法注册

在异常节点执行：

```bash
systemctl status slurmd

sudo journalctl -u slurmd -n 100 --no-pager

slurmd -C

sudo slurmd -G
```

将实际检测到的 CPU 拓扑、内存容量和 GPU 配置与 `slurm.conf`、`gres.conf` 中的配置进行比较。

如果 Slurm 配置的资源超过了节点实际能够提供的资源，节点可能无法正常注册。

#### 节点处于 DRAIN 状态

```bash
sinfo -R

scontrol show node gpu-node-01
```

重点查看 `Reason` 字段。

常见原因包括：

- GPU 数量或型号与配置不一致。
- GPU 驱动异常。
- 节点可用内存不足以满足配置。
- 作业进程清理失败。
- 节点硬件或系统故障。
- 管理员主动设置维护状态。

应首先解决导致 DRAIN 的问题，再通过 `State=RESUME` 恢复节点，而不是反复强制恢复异常节点。

#### 作业长时间处于 PENDING

```bash
squeue -t PENDING

scontrol show job JOBID

squeue --start -j JOBID

sprio -j JOBID
```

常见排队原因如下：

| Reason | 含义 |
|---|---|
| Resources | 当前无法满足作业所需资源 |
| Priority | 存在优先级更高的作业 |
| Reservation | 预约相关调度条件尚未满足 |
| ReqNodeNotAvail | 指定或所需节点不可用 |
| Dependency | 等待其他作业满足依赖条件 |
| QOS 相关限制 | 超出 QoS 所允许的资源或作业额度 |
| Association 相关限制 | 超出用户或账户关联的资源额度 |

#### MUNGE 认证异常

```bash
systemctl status munge

munge -n | unmunge

munge -n | ssh gpu-node-01 unmunge
```

重点检查：

- 所有节点是否使用相同的 MUNGE 密钥。
- 密钥所有者及文件权限是否正确。
- 各节点系统时间是否同步。
- MUNGE 服务是否正常运行。

#### Accounting 数据库异常

```bash
systemctl status mariadb

systemctl status slurmdbd

sudo journalctl -u slurmdbd -n 100 --no-pager

sacctmgr show cluster
```

重点检查数据库服务、连接配置、账户权限及 Slurm 组件版本是否兼容。

#### 计算节点 SSH 登录异常

```bash
# 检查 PAM 访问控制配置
sudo grep -nE \
    'pam_listfile|pam_succeed_if|pam_slurm_adopt' \
    /etc/pam.d/sshd

# 检查特殊用户白名单
sudo cat /etc/security/slurm-adopt-admins

# 查看 SSH 日志
sudo journalctl -u ssh -n 100 --no-pager
```

对于普通用户，首先确认该用户是否在目标节点上具有有效的 Slurm 作业。

对于管理员和特殊项目用户，则需要检查白名单是否生效，以及 PAM 模块的执行顺序是否正确。

#### 共享文件系统异常

如果出现用户无法登录、程序无法读取文件或作业长时间卡在 I/O 操作中的情况，也需要考虑 NFS 服务异常的可能。

```bash
findmnt /workplace

timeout 5 stat "$HOME"

rpcinfo -p nfs-server

ip neigh

dmesg -T | tail -n 50
```

需要注意，NFS 硬挂载发生故障时，部分文件系统操作可能长时间阻塞，甚至无法被普通的超时机制立即终止。在这种情况下，应优先检查 NFS 服务端、网络连通性与 RPC 服务。

### 运维命令速查表

| 功能 | 命令 |
|---|---|
| 检查控制器 | `scontrol ping` |
| 查看节点状态 | `sinfo -N -l` |
| 查看异常节点原因 | `sinfo -R` |
| 查看作业队列 | `squeue` |
| 查看节点详情 | `scontrol show node NODE` |
| 查看作业详情 | `scontrol show job JOBID` |
| 查看作业优先级 | `sprio -l` |
| 查看 FairShare | `sshare -l` |
| 查看历史作业 | `sacct` |
| 查看用户关联 | `sacctmgr show assoc` |
| 查看 QoS | `sacctmgr show qos` |
| 查看预约 | `scontrol show reservation` |
| 暂停节点接收新作业 | `scontrol update NodeName=NODE State=DRAIN Reason="Maintenance"` |
| 恢复节点 | `scontrol update NodeName=NODE State=RESUME` |
| 暂停分区调度 | `scontrol update PartitionName=gpu State=DOWN` |
| 恢复分区调度 | `scontrol update PartitionName=gpu State=UP` |
| 重新加载配置 | `scontrol reconfigure` |
| 检查 CPU 与内存配置 | `slurmd -C` |
| 检查 GPU 资源配置 | `slurmd -G` |
| 查看 Slurm 版本 | `scontrol --version` |
| 查看控制器日志 | `journalctl -u slurmctld` |
| 查看计算节点日志 | `journalctl -u slurmd` |
| 查看数据库守护进程日志 | `journalctl -u slurmdbd` |
| 检查认证 | `munge -n \| unmunge` |
| 检查时间同步 | `chronyc tracking` |
