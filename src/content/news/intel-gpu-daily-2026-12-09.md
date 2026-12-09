---
title: "Intel GPU 技术生态日报 (2026-12-09)"
description: "vLLM 更新至 vllm-xpu-kernels 0.1.18，新增 SYCL Qwen decode 测试的 xfail；llama.cpp SYCL 优化 NVFP4 decode，避免逐元素 pow 计算"
pubDate: "2026-12-09T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **vLLM 更新至 vllm-xpu-kernels 0.1.18，新增 SYCL Qwen decode 测试的 xfail** [详情 →](#triton-xpu-后端)
- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp SYCL 优化 NVFP4 decode，避免逐元素 pow 计算** [详情 →](#llamacpp-sycl)

## 主流框架与上游集成

### llama.cpp SYCL

- **优化 NVFP4 decode 的 UE4M3 缩放**：在 SYCL 后端，NVFP4 MoE 权重的 decode 速度慢，原实现中 ggml_sycl_ue4m3_to_fp32 对每个 scale 调用 sycl::pow()。现在改为从位中直接构建 scale，并优化 vec_dot 辅助函数，避免逐元素 pow 计算，提升 decode 性能。 [PR #32981](https://github.com/ggml-org/llama.cpp/pull/32981)

  > **影响：** llama.cpp SYCL 用户受益于 NVFP4 decode 性能提升。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- OpenVINO 后端 CI 修复与模型支持：OpenVINO 后端修复与增强 [PR #34158](https://github.com/ggml-org/llama.cpp/pull/34158)

</details>

### vLLM XPU

- **Qwen4 XPU 支持 NVFP4 KV cache 等修复**：为 Qwen4 在 XPU 上添加 NVFP4 KV cache、BLOCK_N 8 QSA launch config、pinned PLE 和 bf16 KV 修复，并添加内核测试。 [PR #71939](https://github.com/vllm-project/vllm/pull/71939)

  > **影响：** vLLM XPU 用户使用 Qwen4 模型时获得性能与正确性改进。

## 编译器与加速库

### Triton XPU 后端

- **保留非对齐宽度的 2D 块读取**：在 MaterializeBlockPointer 之前新增 TTGIR pass，当描述符加载的常量宽度不是 2D 块粒度的整数倍时，通过调整描述符来保留 2D 块读取，避免降级为性能较差的标量加载。 [commit 4295054](https://github.com/intel/intel-xpu-backend-for-triton/commit/429505463ccaafcc6b5052e0f2b088fd8abd5f40)

  > **影响：** Triton XPU 后端对非对齐描述符加载的性能提升。

<details class="news-minor">
<summary>其他 4 项小改动</summary>

- 更新 vllm pin 至 0.1.18：更新 vllm pin 并添加 xfail 测试 [commit 566577a](https://github.com/intel/intel-xpu-backend-for-triton/commit/566577a12cbb5c91978a90c911cc80ec4b2a0ce1)
- 更新 SGLANG pin 至 9dc135a：更新 SGLANG pin [commit 9386e92](https://github.com/intel/intel-xpu-backend-for-triton/commit/9386e92b57a194ad2b63810f658916cabe5cc1ce)
- 将 Intel launcher 构建移出核心 build.py：重构 Intel launcher 构建 [commit 1509616](https://github.com/intel/intel-xpu-backend-for-triton/commit/1509616e5456d8902396740e84970debc7941bf9)
- 在 XPU 上启用 float8e4b15 相关测试：启用 e4b15 测试 [commit 60d1e51](https://github.com/intel/intel-xpu-backend-for-triton/commit/60d1e5126de36ef52c01083436f84bc8052a1182)

</details>

### torch-xpu-ops

- **启用 FA2 varlen 前向传播**：修复 varlen Q/K/V/O 偏移中 head 被应用两次的问题，并编写 varlen 前向传播的测试。 [PR #6022](https://github.com/intel/torch-xpu-ops/pull/6022)

  > **影响：** torch-xpu-ops 的 FlashAttention2 varlen 支持。

<details class="news-minor">
<summary>其他 4 项小改动</summary>

- 复制上游 zero_ 测试到 XPU 测试文件：改进 zero_ 测试覆盖 [PR #6289](https://github.com/intel/torch-xpu-ops/pull/6289)
- PR 检查清单增加 AT_PER_OPERATOR_HEADERS 检查：增加构建时间检查 [PR #6565](https://github.com/intel/torch-xpu-ops/pull/6565)
- 移动 domain-knowledge 目录并接入 skill-writer：重组 Claude 技能目录 [PR #6566](https://github.com/intel/torch-xpu-ops/pull/6566)
- 扁平化 action/ 技能并合并 tool-* 技能：扁平化 Claude 技能 [PR #6564](https://github.com/intel/torch-xpu-ops/pull/6564)

</details>

### IntelLabs/Xe-Forge

- **低比特权重：int8 激活按块量化**：在 Xe-Forge 中，低比特权重预填充阶段原本将激活拆分为 hi/lo 两个 bf16 块，现在改为按块量化 int8 激活，避免 fp32 精度的拆分，可能提升性能或精度。 [commit bb59d68](https://github.com/IntelLabs/X-Forge/commit/bb59d68d642b0ea9b83962d31c154086b6c978d0)

  > **影响：** Xe-Forge 的低比特推理用户。

### SYCL 编译器

- **发布 oneAPI DPC++ 编译器 v7.2.1**：Intel 发布 oneAPI DPC++ 编译器 v7.2.1，包含修复和改进。 [v7.2.1](https://github.com/intel/llvm/releases/tag/v7.2.1)

  > **影响：** 使用 DPC++ 的开发者可更新编译器。

## 驱动、内核与图形栈

### Windows 驱动

- **发布 11-14 代核显驱动 32.0.101.7095**：Intel 发布适用于 11 至 14 代 Core 处理器的通用显卡驱动 32.0.101.7095，支持 Windows 10 22H2 和 Windows 11。 [Guru3D](https://www.guru3d.com/download/intel-hd-graphics-driver-download-4590/)

  > **影响：** 使用 11-14 代核显的 Windows 用户可更新驱动。

- **发布 Arc 显卡 Beta 驱动 32.0.101.9261**：Intel 发布 Arc A 系列、B 系列及支持的 Core Ultra 核显的 Beta 功能驱动 32.0.101.9261，构建日期为 11 月 27 日。 [Guru3D](https://www.guru3d.com/download/intel-arc-graphics-driver-download-version-30-101-1325/)

  > **影响：** Arc 显卡用户可获取 Beta 功能驱动。

### IGC 图形编译器

- **IGC v2.44.3 允许子 DWORD 加载合并**：在 IGC v2.44.3 中，EnableSubDWordMergeAlignmentCheck 之前阻止了 i16+i16 到 d32 的加载合并，当地址对齐低于 DWORD 时。现在跳过该检查，当地址是统一基址加上 4 的倍数偏移时，所有通道具有相同对齐，因此合并被认为是有益的。 [v2.44.3](https://github.com/intel/intel-graphics-compiler/releases/tag/v2.44.3)

  > **影响：** Intel GPU 编译器生成更优的加载指令。

- **IGC v2.44.2 保留 mul/mac 读抑制 WA**：在 IGC v2.44.2 中，检查 mul/mac 读抑制 WA 时，考虑中间可能被关闭的整数管道指令，确保 WA 正确应用。 [v2.44.2](https://github.com/intel/intel-graphics-compiler/releases/tag/v2.44.2)

  > **影响：** Intel GPU 编译器正确性修复。
