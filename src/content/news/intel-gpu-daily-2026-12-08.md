---
title: "Intel GPU 技术生态日报 (2026-12-08)"
description: "Triton Intel 后端修复常量折叠导致的编译崩溃；vLLM XPU 启用 FA2 逐序列因果掩码，支持 DiffusionGemma"
pubDate: "2026-12-08T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **Triton Intel 后端修复常量折叠导致的编译崩溃** [详情 →](#triton-xpu-后端)
- <span class="news-badge news-badge--merged">Merged</span> **vLLM XPU 启用 FA2 逐序列因果掩码，支持 DiffusionGemma** [详情 →](#vllm-xpu)

## 主流框架与上游集成

### vLLM XPU

- **XPU FA2 启用逐序列因果掩码**：在 XPU FlashAttention 2 路径上启用 dynamic_causal，使 DiffusionGemma 能在 Intel GPU 上使用 FLASH_ATTN。依赖 vllm_xpu_kernels==0.1.18。 [PR #57747](https://github.com/vllm-project/vllm/pull/57747)

  > **影响：** DiffusionGemma 用户可在 Intel GPU 上使用 FlashAttention。

- **Qwen3.5 XPU 支持序列并行**：为 eager 模式序列并行（SP）启用融合通信+GEMM，支持密集 Qwen3.5 在 XPU 上的残差 SP。属于系列 PR 的第一个。 [PR #61644](https://github.com/vllm-project/vllm/pull/61644)

  > **影响：** Qwen3.5 用户可在 XPU 上使用序列并行。

### llama.cpp SYCL

- **SYCL 后端支持 MUL_MAT 权重缩放**：为 GGML_OP_MUL_MAT 和 MUL_MAT_ID 添加设备端权重后缩放，作为 #28898 的后续。之前设备支持检查会拒绝任何带有缩放的 op。 [PR #33385](https://github.com/ggml-org/llama.cpp/pull/33385)

  > **影响：** llama.cpp SYCL 用户可使用权重缩放。

### HuggingFace Transformers

- **恢复 CPU/XPU 上 MXFP4 GPT-OSS 的 MegaBlocks MoE 内核**：恢复 MegaBlocks MoE 内核用于 MXFP4 GPT-OSS 在 CPU 和 XPU 上，修复 #47773 和 #... 的问题。 [PR #51614](https://github.com/huggingface/transformers/pull/51614)

  > **影响：** CPU/XPU 上 MXFP4 GPT-OSS 用户恢复 MoE 内核。

## 编译器与加速库

### Triton XPU 后端

- **修复常量折叠操作的属性翻译崩溃**：常量折叠导致编译时崩溃，因为代码假设每个操作只生成单条 LLVM 指令。通过为常量折叠路径添加专门处理来修复。 [commit 7269916](https://github.com/intel/intel-xpu-backend-for-triton/commit/72699162f89a2eab94f3e7af2800cb23629578c3)

  > **影响：** 使用 Triton Intel 后端且触发常量折叠的用户将不再遇到编译崩溃。

- **回退 fp8 dot_scaled 块缩放 DPAS 降低**：回退 #9055，因为新测试在 zebin 阶段为假 cri 目标编译，LTS 运行失败。属于回退，根因未解决。 [commit 3a675e2](https://github.com/intel/intel-xpu-backend-for-triton/commit/3a675e2a5683900feed1334667ac2278a13d4f5b)

  > **影响：** 依赖该降低的用户将回退到旧行为。

- **修复 store 布局转换仅重类型化操作数**：当 DPAS 派生的布局到达 tt.store 的操作数时，pass 会移动所有操作数（指针、值和掩码）的布局，但只有部分操作数可以被重类型化。修复为仅将布局推入可重类型化的操作数。 [commit 8a002c8](https://github.com/intel/intel-xpu-backend-for-triton/commit/8a002c8c3ee0c85931c30411afddb05e921f4fc9)

  > **影响：** 修复了 RemoveLayoutConversions pass 中可能的错误布局传播。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 拆分 SYCL 查找器按来源：拆分 SYCL 查找器 [commit 9f46e3f](https://github.com/intel/intel-xpu-backend-for-triton/commit/9f46e3fd7ec8c188ccc19112a9165608732bf15a)
- 取消跳过 PVC 上的混合 chunked-prefill 测试：取消跳过 PVC 测试 [commit 219b0f1](https://github.com/intel/intel-xpu-backend-for-triton/commit/219b0f10d50989f81aeaeae99cf15e0f5c0a424d)

</details>

### IntelLabs/Xe-Forge

<details class="news-minor">
<summary>2 项小改动</summary>

- Codex 修复重试计数和默认截止时间：Codex 修复重试和截止时间 [commit 1344ccd](https://github.com/IntelLabs/X-Forge/commit/1344ccdf7089df16ecce239222a09d77f54b106f)
- 比较运行时字段差异视为测量：比较运行时字段差异 [commit 431d968](https://github.com/IntelLabs/X-Forge/commit/431d9680b091fbfd08292974e81738fb5f497dd2)

</details>

## 驱动、内核与图形栈

### Linux 图形栈

<details class="news-minor">
<summary>1 项小改动</summary>

- LLVM 为 Arrow Lake 等改用 Lunar Lake 调度模型：LLVM 调度模型更新 [Phoronix](https://www.phoronix.com/news/LLVM-Model-Arrow-Panther-Lake)

</details>

### Level Zero

<details class="news-minor">
<summary>1 项小改动</summary>

- Level Zero Loader v1.37.0 发布：Level Zero Loader 更新 [v1.37.0](https://github.com/oneapi-src/level-zero/releases/tag/v1.37.0)

</details>
