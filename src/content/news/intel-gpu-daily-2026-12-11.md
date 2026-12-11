---
title: "Intel GPU 技术生态日报 (2026-12-11)"
description: "XPU 恢复 SGLang GDN 多项目评分测试；修复 XPU max/min 混合 dtype 类型提升错误"
pubDate: "2026-12-11T08:30:00.000Z"
tags:
  - Intel
  - GPU
  - Arc
  - oneAPI
  - XPU
  - 日报
categories:
  - 技术日报
  - 显卡
draft: false
---

## 核心速览

- <span class="news-badge news-badge--merged">Merged</span> **XPU 恢复 SGLang GDN 多项目评分测试** [详情 →](#triton-xpu-后端)
- <span class="news-badge news-badge--merged">Merged</span> **修复 XPU max/min 混合 dtype 类型提升错误** [详情 →](#torch-xpu-ops)

## 编译器与加速库

### Triton XPU 后端

- **SIMD32 子组块 IO 在 32 字节 GRF 平台禁用**：IGC 在 32 字节 GRF 的 GPU（如 DG1、TGL、ADL、DG2/A770、MTL）上拒绝 SIMD32 子组块读写，此补丁确保 Triton 在这些平台不生成 SIMD32 块 IO，避免运行时错误。 [commit 8e5858c](https://github.com/intel/intel-xpu-backend-for-triton/commit/8e5858c22ae8058fff51d67a33f0927c0bc742ef)

  > **影响：** 使用这些 GPU 的 Triton 用户不再遇到块读取不支持的错误。

- **DPAS 支持 M<8 的块缩放点积**：tl.dot_scaled 在 BLOCK_M 为 1、2、4 时在支持块缩放 DPAS 的目标上中止。此补丁将 M 填充到 8 行，使块缩放 DPAS 能处理小 M 值。 [commit 7ea56b1](https://github.com/intel/intel-xpu-backend-for-triton/commit/7ea56b1f636ee37f0c73456345c2b38eb140c839)

  > **影响：** 使用小 BLOCK_M 的 tl.dot_scaled 用户不再遇到中止。

<details class="news-minor">
<summary>其他 3 项小改动</summary>

- 恢复 SGLang GDN 多项目评分测试：重新启用 XPU 上 GDN 多项目评分测试 [commit 32e3138](https://github.com/intel/intel-xpu-backend-for-triton/commit/32e3138e148b55ef575fbb83f34155630aaa0fea)
- 跳过 BMG 量化精度失败测试：跳过 BMG 上三个量化精度测试 [commit d6ce3a8](https://github.com/intel/intel-xpu-backend-for-triton/commit/d6ce3a86d5149c1013576d49001fe629a5856565)
- 块指针循环融合跳过条件扩展：修复外层循环定义行步幅时的循环融合问题 [commit 140a98a](https://github.com/intel/intel-xpu-backend-for-triton/commit/140a98a5b52779d6f71f897fdccd4f2efb533abf)

</details>

### IntelLabs/Xe-Forge

<details class="news-minor">
<summary>3 项小改动</summary>

- Xe-Forge 新增 CPU 算子知识库：Xe-Forge 知识库新增 CPU 算子配方 [commit 0f9bb7c](https://github.com/IntelLabs/X-Forge/commit/0f9bb7c4c232339097f36ff733ccf5bdb81d4ab6)
- Xe-Forge 原生引擎默认每解码步一个并行区域：Xe-Forge 原生引擎默认每步一个并行区域 [commit 229577e](https://github.com/IntelLabs/X-Forge/commit/229577e56241da97c86f03fd481fca1285e46373)
- Xe-Forge 知识库新增主机解码模式：Xe-Forge 知识库新增主机解码模式 [commit d63a123](https://github.com/IntelLabs/X-Forge/commit/d63a1230df5c9088a60ff8df9350453593891388)

</details>

### torch-xpu-ops

- **修复 XPU max/min 混合 dtype 类型提升**：maximum_kernel 和 minimum_kernel 错误地使用输出 dtype 而非 common_dtype 进行分发，导致混合 dtype 输入（如 float 与 int）结果错误。此补丁改用 common_dtype。 [PR #6099](https://github.com/intel/torch-xpu-ops/pull/6099)

  > **影响：** XPU 上混合 dtype 的 max/min 操作结果正确。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- torch-xpu-ops 完善 PR 描述规则：torch-xpu-ops 添加 PR 描述规则 [PR #6568](https://github.com/intel/torch-xpu-ops/pull/6568)
- 替换 ATen 伞头文件为按算子包含：替换 ATen 伞头文件为按算子包含 [PR #6569](https://github.com/intel/torch-xpu-ops/pull/6569)

</details>

### XeStrata

- **XeStrata 修复 NVPTX 旧架构原子存储问题**：NVPTX 在 sm_60 及更老架构上拒绝 release 原子存储，导致 cuda12.4 设备链接失败。此补丁改用 relaxed 存储配合 release fence 发布映射 id。 [commit d2094de](https://github.com/MistVVK/XeStrata/commit/d2094def00b2ff1dd1b433ce472461d8b8f12565)

  > **影响：** 修复旧 NVIDIA GPU 上的设备链接问题。

- **XeStrata 集成异步磁盘缓存退避**：为两个引擎和 server.py 集成会话缓存的异步磁盘退避，实现 RAM 溢出时直接磁盘卸载、零 I/O 队列重新获取和退出时全量刷新。 [commit 63a651b](https://github.com/MistVVK/XeStrata/commit/63a651bb78a475e4527355c78c440634fc72f742)

  > **影响：** 提升长会话场景下的内存管理效率。

<details class="news-minor">
<summary>其他 3 项小改动</summary>

- XeStrata 版本更新至 xe0.2.23-3：XeStrata 版本更新至 xe0.2.23-3 [commit 4fab388](https://github.com/MistVVK/XeStrata/commit/4fab388cd5e079c6ccffe350fe75d619b9bd83bd)
- XeStrata 更新基准测试模型：XeStrata 基准测试改为 Qwen4-35B-A3B MIX1 [commit ff73e30](https://github.com/MistVVK/XeStrata/commit/ff73e3070b819ef5f7950df60fde147accfe61ff)
- XeStrata 自动模型选型更新：XeStrata 自动模型选型更新 [commit 68eb6fe](https://github.com/MistVVK/XeStrata/commit/68eb6fe8db8f9554276916f7325df4ae40fb6ae8)

</details>

## 驱动、内核与图形栈

### Linux 图形栈

- **Linux 7.5 将 Crescent Island 驱动视为稳定**：Linux 7.5 内核的 Xe 驱动将不再隐藏 Intel GPU D 系列 Crescent Island 硬件，视为稳定支持，该硬件面向企业 AI 加速器，预计 2027 年可用。 [Phoronix](https://www.phoronix.com/news/Linux-7.5-Intel-CRI-Stable)

  > **影响：** Crescent Island 用户可在 Linux 7.5 上直接使用驱动。
