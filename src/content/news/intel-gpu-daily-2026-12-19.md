---
title: "Intel GPU 技术生态日报 (2026-12-19)"
description: "torch-xpu-ops 同步上游测试，覆盖大幅提升；Triton 回退 i16 dot 重构修复 GB300 性能回退"
pubDate: "2026-12-19T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **torch-xpu-ops 同步上游测试，覆盖大幅提升** [详情 →](#torch-xpu-ops)
- <span class="news-badge news-badge--merged">Merged</span> **Triton 回退 i16 dot 重构修复 GB300 性能回退** [详情 →](#triton-xpu-后端)

## 主流框架与上游集成

### vLLM XPU

- **XPU 上 MXFP8 AG+GEMM 重叠**：为残差 SP 下的 MXFP8 检查点添加 all_gather 和 GEMM 重叠，避免未融合路径。 [PR #74115](https://github.com/vllm-project/vllm/pull/74115)

  > **影响：** 使用 MXFP8 残差 SP 的 XPU 用户性能提升。

### llama.cpp SYCL

- **SYCL AOT 构建排除 XMX 内核**：为无 16 位 dpas 的 GPU AOT 构建排除 XMX mat-vec 内核，避免 ocloc 失败。 [PR #34895](https://github.com/ggml-org/llama.cpp/pull/34895)

  > **影响：** 修复特定 GPU AOT 构建失败。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- SYCL 替换废弃函数：SYCL 2020 现代化 [PR #34373](https://github.com/ggml-org/llama.cpp/pull/34373)

</details>

## 编译器与加速库

### torch-xpu-ops

- **Reduce 优化向量化存储**：非最内维归约时，将工作项的输出向量合并为单个向量存储，避免部分写入 dword。 [PR #6644](https://github.com/intel/torch-xpu-ops/pull/6644)

  > **影响：** 提升 1/2 字节输出归约性能。

<details class="news-minor">
<summary>其他 4 项小改动</summary>

- 同步上游测试文件，覆盖提升：测试同步，覆盖增加 [PR #6692](https://github.com/intel/torch-xpu-ops/pull/6692)
- 移除冗余量化测试包装：移除冗余测试包装 [PR #6586](https://github.com/intel/torch-xpu-ops/pull/6586)
- CI 禁用问题需记录责任 PR：CI 根因流程加强 [PR #6743](https://github.com/intel/torch-xpu-ops/pull/6743)
- 启用 histogramdd 测试：启用 histogramdd 测试 [PR #6249](https://github.com/intel/torch-xpu-ops/pull/6249)

</details>

### Triton XPU 后端

- **回退 i16 dot 重构避免寄存器溢出**：回退 #13111 的 i16 dot 重构，因在 GB300 上导致 warp-specialized NVFP4 matmul 性能回退，内部 MMA 循环寄存器溢出。 [commit 97a0a28](https://github.com/intel/intel-xpu-backend-for-triton/commit/97a0a288bf4f83e88bbb238c4ba1e4b404894664)

  > **影响：** GB300 上使用 NVFP4 matmul 的用户性能恢复。

<details class="news-minor">
<summary>其他 4 项小改动</summary>

- CDNA4 使用 32 有效 LDS 银行：CDNA4 LDS 银行调整 [commit 20016b8](https://github.com/intel/intel-xpu-backend-for-triton/commit/20016b874e911b3ceaae826dc492e24b44f53dd6)
- GSan 初步支持 gfx1250：GSan 支持 gfx1250 [commit aafeec2](https://github.com/intel/intel-xpu-backend-for-triton/commit/aafeec29255f150469c6c6eafc8e5857890a38d3)
- GSan 目标特定降级移至钩子：GSan 重构以支持多后端 [commit 02df396](https://github.com/intel/intel-xpu-backend-for-triton/commit/02df39615382a3b378932a95be3906146f425106)
- Gluon 添加松弛 cluster-scope mbarrier：Gluon 增强 mbarrier 支持 [commit bcee1eb](https://github.com/intel/intel-xpu-backend-for-triton/commit/bcee1eb1eca77520877ab1ff9178ccee98a6f455)

</details>

### Optimum-Intel

- **optimum-intel 发布 v2.4.1**：修复 SAM 校准的依赖版本固定、Mamba/FalconMamba 导出兼容性，并固定 torch<2.16。 [v2.4.1](https://github.com/huggingface/optimum-intel/releases/tag/v2.4.1)

  > **影响：** 使用 optimum-intel 的用户应升级以获取修复。
