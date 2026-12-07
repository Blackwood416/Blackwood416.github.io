---
title: "Intel GPU 技术生态日报 (2026-12-07)"
description: "Triton Intel 后端移除 llvm.assume 规避 BMG 自动调优挂起；Triton Intel 后端支持无 fp8 DPAS 的 block scale DPAS 路径"
pubDate: "2026-12-07T08:30:00.000Z"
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

- <span class="news-badge news-badge--workaround">Workaround</span> **Triton Intel 后端移除 llvm.assume 规避 BMG 自动调优挂起** [详情 →](#triton-xpu-后端)
- <span class="news-badge news-badge--merged">Merged</span> **Triton Intel 后端支持无 fp8 DPAS 的 block scale DPAS 路径** [详情 →](#triton-xpu-后端)

## 主流框架与上游集成

### llama.cpp SYCL

- **llama.cpp SYCL 后端引入 XMX 兼容层**：该补丁为 llama.cpp 的 SYCL 后端引入 XMX 兼容层，以简化针对不同 Intel Xe 硬件（Xe、Xe2、Xe3p）的 XMX 内核编写和调优。 [PR #32728](https://github.com/ggml-org/llama.cpp/pull/32728)

  > **影响：** 使用 llama.cpp 的 Intel GPU 用户可期待更好的 XMX 性能，但需等待后续集成。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- llama.cpp 脚本文件转换为 CRLF 格式：llama.cpp 脚本文件转换为 CRLF 格式 [PR #32457](https://github.com/ggml-org/llama.cpp/pull/32457)

</details>

## 编译器与加速库

### Triton XPU 后端

- **移除 llvm.assume 规避 BMG 挂起**：该补丁在将内核交给 LLVM 前丢弃 llvm.intr.assume，作为对 #9084 的规避。该问题导致 BMG 上自动调优 Inductor bmm 模板时挂起。自 #8579 起，tl.assume 事实会保留到 LLVM，触发此问题。 [commit a1d3c4c](https://github.com/intel/intel-xpu-backend-for-triton/commit/a1d3c4c7ae54f9e6c06598dd529921f4cfdc0a30)

  > **影响：** 使用 BMG 且自动调优 bmm 模板的用户可避免挂起，但属于规避，根因未解决。

- **fp8 dot_scaled 降级到 block scale DPAS**：该补丁修复 #8986，在目标支持 block scale DPAS 但不支持 fp8 DPAS 时，将 fp8 tt.dot_scaled 降级到 block scale DPAS。这扩展了 fp8 点积的硬件兼容性。 [commit 6bb7204](https://github.com/intel/intel-xpu-backend-for-triton/commit/6bb72047a66d9305769ec381bedef6af471a6f2d)

  > **影响：** 使用支持 block scale DPAS 但不支持 fp8 DPAS 的 Intel GPU 用户可获得 fp8 点积支持。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- ReassociateDotScale 跳过 fp8 操作数：ReassociateDotScale 跳过 fp8 操作数 [commit e4596b3](https://github.com/intel/intel-xpu-backend-for-triton/commit/e4596b383a605a14ca983dfe8b9a808ef81c8cfb)

</details>

## 驱动、内核与图形栈

### Linux 图形栈

<details class="news-minor">
<summary>1 项小改动</summary>

- Wildcat Lake R 首个 Linux 补丁出现：Wildcat Lake R 首个 Linux 补丁出现 [Phoronix](https://www.phoronix.com/news/Intel-Wildcat-Lake-R-Linux)

</details>
