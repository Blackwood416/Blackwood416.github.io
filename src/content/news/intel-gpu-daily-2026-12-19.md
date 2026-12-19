---
title: "Intel GPU 技术生态日报 (2026-12-19)"
description: "torch-xpu-ops 同步上游测试并移除冗余包装，覆盖提升；llama.cpp SYCL 修复 fp16/fp32 add 崩溃并支持 bf16 GEMV"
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

- <span class="news-badge news-badge--merged">Merged</span> **torch-xpu-ops 同步上游测试并移除冗余包装，覆盖提升** [详情 →](#torch-xpu-ops)
- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp SYCL 修复 fp16/fp32 add 崩溃并支持 bf16 GEMV** [详情 →](#llamacpp-sycl)

## 主流框架与上游集成

### llama.cpp SYCL

- **修复 SYCL Add() 对 fp16/fp32 的崩溃**：llama.cpp SYCL 后端 Add() 缺少 fp16/fp32 支持导致 UT 崩溃，本次补充该情况，所有相关 UT 在 B60 上通过。 [PR #34567](https://github.com/ggml-org/llama.cpp/pull/34567)

  > **影响：** 使用 SYCL 后端且依赖 fp16/fp32 Add 运算的用户

- **新增调试变量禁用 commu_fast 方法**：PR #30956 实现的通信快速方法在 -sm tensor 多 GPU 场景下可能导致挂起或 Level Zero 错误，本次新增 GGML_SYCL_ENABLE_COMMU_FAST 调试变量以禁用该方法。属于规避措施，根因未解决。 [PR #33609](https://github.com/ggml-org/llama.cpp/pull/33609)

  > **影响：** 使用 -sm tensor 多 GPU 且遇到挂起问题的用户可设置该变量规避

- **SYCL GEMV 支持 bf16 和转置张量**：为 GEMV 添加 bf16 支持，并支持 fp16/bf16 的转置张量，修复 issue #34322。所有相关 UT 通过。 [PR #34671](https://github.com/ggml-org/llama.cpp/pull/34671)

  > **影响：** 使用 SYCL 后端且依赖 bf16 GEMV 或转置张量的用户

- **AOT 构建排除无 Xe2 dpas 的 XMX 内核**：针对无 16 位 dpas 的 GPU（如 mtl-u）的 AOT 构建在 ocloc 上失败，本次用 GGML_SYCL_XMX_AOT_SG 保护 GGML_SYCL_MMVQ_HAS_XMX，与 fattn-dpas.cpp 一致。 [PR #34895](https://github.com/ggml-org/llama.cpp/pull/34895)

  > **影响：** 使用无 Xe2 dpas GPU 且进行 AOT 构建的用户

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- SYCL 2020 替代废弃函数：替换废弃 SYCL 函数 [PR #34373](https://github.com/ggml-org/llama.cpp/pull/34373)

</details>

### vLLM XPU

- **XPU 上 MXFP8 残差 SP 的 AG+GEMM 重叠**：在残差序列并行下，MXFP8 检查点仍使用未融合的 all_gather+linear 路径，本次添加 AG+GEMM 重叠以提升性能，作为 #70557 的后续。 [PR #74115](https://github.com/vllm-project/vllm/pull/74115)

  > **影响：** 使用 Intel Qwen3.8-27B MXFP8 且启用残差 SP 的 vLLM 用户

## 编译器与加速库

### torch-xpu-ops

- **Reduce 操作合并输出向量存储**：非最内维归约时，每个工作项拥有连续输出但分别标量存储，导致 1/2 字节输出部分写 dword。现改为将输出合并为一个向量存储，提升效率。 [PR #6644](https://github.com/intel/torch-xpu-ops/pull/6644)

  > **影响：** 使用 torch-xpu-ops 进行非最内维归约且输出为 1/2 字节的用户

<details class="news-minor">
<summary>其他 4 项小改动</summary>

- 同步上游测试文件并替换本地 XPU 版本：同步上游测试，覆盖提升 [PR #6692](https://github.com/intel/torch-xpu-ops/pull/6692)
- 移除冗余的 quantization/core 测试包装：移除冗余测试包装 [PR #6586](https://github.com/intel/torch-xpu-ops/pull/6586)
- CI 禁用问题需记录肇事 PR：CI 禁用问题需记录肇事 PR [PR #6743](https://github.com/intel/torch-xpu-ops/pull/6743)
- 启用 histogramdd 测试：启用 histogramdd 测试 [PR #6249](https://github.com/intel/torch-xpu-ops/pull/6249)

</details>

### Optimum-Intel

- **optimum-intel 发布 v2.4.1 修复导出问题**：修复 SAM 校准的检测数据集版本固定、Mamba/FalconMamba 导出兼容 openvino>=2026.5，并固定 torch<2.16。属于维护性发布。 [v2.4.1](https://github.com/huggingface/optimum-intel/releases/tag/v2.4.1)

  > **影响：** 使用 optimum-intel 导出 Mamba/FalconMamba 或 SAM 校准的用户

### Triton XPU 后端

- **AMD CDNA4 使用 32 有效 LDS 银行**：在 AMD CDNA4 (gfx950) 上，LDS 对宽指令提供 64 银行，但窄指令（<=32位）应使用 32 有效银行以优化性能。该提交调整了 LDS 银行配置。 [commit 20016b8](https://github.com/intel/intel-xpu-backend-for-triton/commit/20016b874e911b3ceaae826dc492e24b44f53dd6)

  > **影响：** 使用 AMD CDNA4 且依赖窄 LDS 指令的性能敏感用户
