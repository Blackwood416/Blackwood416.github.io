---
title: "Intel GPU 技术生态日报 (2026-12-20)"
description: "SGLang 修复四模型 XPU 精度问题"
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

## 主流框架与上游集成

### SGLang XPU

- **修复四模型 XPU 精度问题**：在 8 卡 Intel Arc Pro B70 上运行 P1 精度测试时，四个模型在 SGLang 中失败，而非内存或配置问题。修复包括 MiniMax-M2 的 qk-norm、Llama-4 视觉检测、LTX-2 vocoder 和 diffusers 视频任务类型，其中三个修复限定于 XPU。 [PR #56300](https://github.com/sgl-project/sglang/pull/56300)

  > **影响：** 使用这些模型的 XPU 用户将获得正确性提升。

### llama.cpp SYCL

<details class="news-minor">
<summary>1 项小改动</summary>

- SYCL 抑制弃用警告：SYCL 抑制弃用警告 [PR #35186](https://github.com/ggml-org/llama.cpp/pull/35186)

</details>

## 编译器与加速库

### Triton XPU 后端

<details class="news-minor">
<summary>2 项小改动</summary>

- 基准监控目录审查后续：基准监控目录审查后续 [commit f934dfd](https://github.com/intel/intel-xpu-backend-for-triton/commit/f934dfd4ba9719d9e28b2e71740f53d3aeee92bb)
- 移除废弃的 IntelGPUError 别名：移除废弃的 IntelGPUError 别名 [commit 1d1b26e](https://github.com/intel/intel-xpu-backend-for-triton/commit/1d1b26ee20cb5023e6128be1768b245e66119d30)

</details>

### IntelLabs/Xe-Forge

<details class="news-minor">
<summary>1 项小改动</summary>

- Xe-Forge 自动克隆内核仓库：Xe-Forge 自动克隆内核仓库 [commit 3c3be73](https://github.com/IntelLabs/X-Forge/commit/3c3be7358aff09ab68a4609ec0933df740d29351)

</details>

## 驱动、内核与图形栈

### Windows 驱动

- **Intel 以太网驱动 31.3 发布**：Intel 发布了以太网网络适配器驱动包 31.3，支持 Windows 10 和 Windows 11。 [Guru3D](https://www.guru3d.com/download/intel-network-installation-software/)

  > **影响：** 使用 Intel 以太网适配器的 Windows 用户可更新驱动。

## 社区反馈

### IGCIT 问题追踪

<details class="news-minor">
<summary>1 项小改动</summary>

- 屏幕随机冻结问题报告：屏幕随机冻结问题报告 [#1683](https://github.com/IGCIT/Intel-GPU-Community-Issue-Tracker-IGCIT/issues/1683)

</details>
