---
title: 服务器运维笔记02 NIS 和 NFS
date: '2026-12-03T16:46:00+08:00'
katex: true
tags:
  - Linux
  - HPC
  - GPU Cluster
categories:
  - 服务器运维笔记
---

> 在管理多个服务器之后，面对更多用户使用服务器的需求，要在每一台机器维护用户信息时一件非常麻烦的事情；同时，用户也不希望自己的数据只能在一台机器上使用。面对多台性能相同的机器，用户有选择机器登录并完成任务的需求。此时，多用户管理系统与存储共享系统就成为了运维服务器的迫切需要。
>
> 多用户管理系统与共享存储均是在老师协助下推荐并使用的。

## 多用户管理系统 NIS (Network Information Services)

### 服务端配置

#### 安装服务端

```bash
sudo apt update
sudo apt install ypserv
```

#### 配置域名

```bash
sudo nano /etc/sysctl.conf
```

```ini
kernel.domainname = jlu.nis
```

```bash
sudo nano /etc/defaultdomain
```

直接注入domainname，即 `jlu.nis` ，编写完成后使用 `nisdomainname` 查看是否配置好nis域名。

#### Makefile

```bash
sudo vim /var/yp/Makefile
```

```
ALL =   passwd group hosts netgrp
```

修改完之后执行 `/usr/lib/yp/ypinit -m` ，在弹出的信息中确认服务端host

#### 配置系统服务

编辑文件 `/lib/systemd/system/ypserv.service `

```ini
[Unit]
Description=NIS/YP (Network Information Service) Server
Requires=rpcbind.service
After=network.target rpcbind.service 
Before=ypbind.service

[Service]
Type=forking
PIDFile=/run/ypserv.pid
Environment=YPSERVARGS= # "-p port"
EnvironmentFile=-/etc/default/nis
ExecStartPre=/bin/domainname -F /etc/defaultdomain
ExecStart=/usr/sbin/ypserv $YPSERVARGS

[Install]
WantedBy=multi-user.target
```

可指定端口号，不指定则使用默认端口

然后添加为服务

```bash
sudo systemctl enable ypserv --now
sudo lsof -i |grep ypserv
```

编辑文件 `/lib/systemd/system/yppasswdd.service`

```ini
[Unit]
Description=NIS Users Passwords Change Server
Requires=rpcbind.service
Wants=network-online.target
After=network-online.target rpcbind.service

[Service]
Type=forking
PIDFile=/run/yppasswdd.pid
Environment=YPPASSWDDARGS= YPCHANGEOK=chsh YPPWDDIR=/etc
# Environment=YPPASSWDDARGS="-p port" YPCHANGEOK=chsh YPPWDDIR=/etc
EnvironmentFile=-/etc/default/nis
ExecStartPre=/bin/domainname -F /etc/defaultdomain
ExecStart=/usr/sbin/rpc.yppasswdd -D $YPPWDDIR -e $YPCHANGEOK $YPPASSWDDARGS

[Install]
WantedBy=multi-user.target
```

添加为服务

```bash
sudo systemctl enable yppasswdd --now
sudo lsof -i | grep yppas
```

### 客户端配置

#### 安装软件

```bash
sudo apt update
sudo apt install -y ypbind-mt 
```

#### 配置域名

编辑 `/etc/defaultdomain` : `jlu.nis`

编辑 `/etc/yp.conf` : `domain jlu.nis server 10.4.3.120`

#### 配置服务

```bash
sudo systemctl enable ypbind --now
```

```bash
sudo nano /etc/nsswitch.conf
```
```ini
passwd:         files systemd nis
group:          files systemd nis
shadow:         files nis
gshadow:        files

hosts:          files nis mdns4_minimal [NOTFOUND=return] dns
networks:       files

protocols:      db files
services:       db files
ethers:         db files
rpc:            db files

netgroup:       nis
```

本部分（客户端配置与服务端配置）通过[CC 4.0 BY-SA](https://creativecommons.org/licenses/by-sa/4.0/)协议转载自 [CSDN: Ubuntu 22.04配置NIS服务](https://blog.csdn.net/davei1988/article/details/141639252)。

## 共享存储 NFS (Network File System)

NIS 解决了不同机器的用户管理问题，NFS 则解决了这些用户的个人数据问题。如果不使用 NFS，在使用不同机器时，用户需要在不同机器传输代码和数据集，虚拟环境等也需要重新配置，每切换一个节点就需要重新配置环境，相当复杂与耗费心神。

因此，本系统引入共享存储 NFS，将所有用户的家目录激动存放在单一存储服务器上，通过挂载实现将共享存储的目录共享给所有节点。

### NFS 的配置

NFS 服务器由老师提供，因此只需要将远程服务器挂载到本地就可以了

首先安装NFS客户端

```bash
sudo apt update
sudo apt install nfs-common
```

假设NFS服务器ip地址为 `jlunfs`，共享目录为 `/mnt/project`

测试网络连通性，`ping -c jlunfs`，然后查看服务端提供的共享目录 `showmount -e jlunfs`

接下来创建本地挂载目录，`sudo mkdir -p /workplace`，然后手动挂载NFS

```bash
sudo mount -t nfs \
    -o vers=3,proto=tcp,hard \
    jlunfs:/mnt/project \
    /workplace
```

然后可以验证挂载结果
```bash
findmnt -t nfs,nfs4
df -hT /workplace
nfsstat -m
```

一切顺利，可以配置NFS永久挂载

先修改 `/etc/fstab`，添加一行 `jlunfs:/mnt/project /workplace nfs rw,hard,vers=3,proto=tcp,_netdev 0 0`

然后重新加载系统配置 `sudo systemctl daemon-reload`，全部挂载 `sudo mount -a`

## 在 NFS 中使用 NIS

为了确保 NIS 用户能正常在每一台机器上都能使用相同的目录，我们需要把NIS用户的家目录设置到 NFS 上。为此，可以在创建用户时使用 NIS 服务器创建新用户，并且指定家目录：

```bash
sudo useradd -d /workplace/home/user -m user -s /bin/bash
```

创建用户并设置密码后，需要更新 NIS 用户
```bash
cd /var/yp
sudo make
```

在其他节点验证 `getent passwd $USER`，若能正常输出，说明用户已创建成功。


