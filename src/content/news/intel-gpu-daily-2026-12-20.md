---
title: "Intel GPU 技术生态日报 (2026-12-20)"
description: "SGLang 修复四模型 XPU 精度问题；torch-xpu-ops 修复大张量随机数设备丢失"
pubDate: "2026-12-20T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **SGLang 修复四模型 XPU 精度问题** [详情 →](#sglang-xpu)
- <span class="news-badge news-badge--merged">Merged</span> **torch-xpu-ops 修复大张量随机数设备丢失** [详情 →](#torch-xpu-ops)

## 主流框架与上游集成

### SGLang XPU

- **修复 MiniMax-M2 等四模型 XPU 精度问题**：在 8 卡 Arc Pro B70 上运行 P1 精度测试时，四个模型在 sglang 内部失败，而非内存或配置问题。修复包括 MiniMax-M2 的 qk-norm、Llama-4 视觉检测、LTX-2 vocoder 和 diffusers 视频任务类型，其中三个修复限定于 XPU。 [PR #56300](https://github.com/sgl-project/sglang/pull/56300)

  > **影响：** 使用 SGLang 在 Intel XPU 上运行这些模型的用户将获得正确结果。

### llama.cpp SYCL

<details class="news-minor">
<summary>1 项小改动</summary>

- SYCL 代码迁移至 2020 标准：SYCL 代码迁移至 2020 标准 [PR #34373](https://github.com/ggml-org/llama.cpp/pull/34373)

</details>

## 编译器与加速库

### Triton XPU 后端

<details class="news-minor">
<summary>2 项小改动</summary>

- 基准监控目录审查后续修复：基准监控目录审查修复 [commit f934dfd](https://github.com/intel/intel-xpu-backend-for-triton/commit/f934dfd4ba9719d9e28b2e71740f53d3aeee92bb)
- 移除废弃的 IntelGPUError 别名：移除废弃错误别名 [commit 1d1b26e](https://github.com/intel/intel-xpu-backend-for-triton/commit/1d1b26ee20cb5023e6128be1768b245e66119d30)

</details>

### IntelLabs/Xe-Forge

<details class="news-minor">
<summary>1 项小改动</summary>

- Xe-Forge 自动查找内核仓库：Xe-Forge 自动克隆内核仓库 [commit 3c3be73](https://github.com/IntelLabs/X-Forge/commit/3c3be7358aff09ab68a4609ec0933df740d29351)

</details>

### torch-xpu-ops

- **分布内核改用 64 位网格步长索引**：`random_` 等分布内核在元素数接近 2^31 时触发 `UR_RESULT_ERROR_DEVICE_LOST`，因为 32 位索引子迭代器溢出。改用 64 位网格步长索引修复此问题。 [PR #6739](https://github.com/intel/torch-xpu-ops/pull/6739)

  > **影响：** 使用 torch-xpu-ops 生成接近 2^31 元素随机数的用户将不再遇到设备丢失错误。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 启用 histogramdd 测试：启用 histogramdd 测试 [PR #6249](https://github.com/intel/torch-xpu-ops/pull/6249)

</details>

## 驱动、内核与图形栈

### Windows 驱动

<details class="news-minor">
<summary>1 项小改动</summary>

- Intel 以太网驱动 31.3 发布：Intel 以太网驱动 31.3 发布 [Guru3D](https://www.guru3d.com/download/intel-network-installation-software/)

</details>

## 社区反馈

### IGCIT 问题追踪

<details class="news-minor">
<summary>1 项小改动</summary>

- 屏幕随机冻结但主机运行：屏幕随机冻结问题报告 [#1683](https://github.com/IGCIT/Intel-GPU-Community-Issue-Tracker-IGCIT/issues/1683)

</details>
