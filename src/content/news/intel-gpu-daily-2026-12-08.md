---
title: "Intel GPU 技术生态日报 (2026-12-08)"
description: "fp8 dot_scaled 块缩放 DPAS 降级重新合入，修复 BMG 挂起；vLLM 新增 XPU_ATTN 后端，基于 vllm-xpu-kernels"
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

- <span class="news-badge news-badge--merged">Merged</span> **fp8 dot_scaled 块缩放 DPAS 降级重新合入，修复 BMG 挂起** [详情 →](#triton-xpu-后端)
- <span class="news-badge news-badge--merged">Merged</span> **vLLM 新增 XPU_ATTN 后端，基于 vllm-xpu-kernels** [详情 →](#vllm-xpu)

## 主流框架与上游集成

### vLLM XPU

- **vLLM 新增 XPU_ATTN 注意力后端**：新增 XPU_ATTN 后端，基于 vllm-xpu-kernels 的 flash attention 操作，可选启用，默认后端不变。 [PR #69588](https://github.com/vllm-project/vllm/pull/69588)

  > **影响：** vLLM 用户可在 Intel GPU 上使用 XPU_ATTN 后端。

- **隔离 Kimi 实现与 ROCm**：XPU 不再复用 AMD 的 Triton Kimi 实现，避免无条件 ROCm 导入导致启动失败。 [PR #71469](https://github.com/vllm-project/vllm/pull/71469)

  > **影响：** vLLM XPU 用户，Kimi-Linear 启动不再崩溃。

- **启用 FA2 每序列因果掩码**：在 XPU FlashAttention 2 路径启用 dynamic_causal，使 DiffusionGemma 可在 Intel GPU 上运行。 [PR #57747](https://github.com/vllm-project/vllm/pull/57747)

  > **影响：** vLLM XPU 用户，DiffusionGemma 支持 FLASH_ATTN。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 移除 vllm-xpu-kernels 的 find-links：移除 vllm-xpu-kernels find-links [PR #71720](https://github.com/vllm-project/vllm/pull/71720)

</details>

### llama.cpp SYCL

- **SYCL XMX 启用系列第二部分：完整类型支持**：为 SYCL 后端添加 XMX 类型支持，性能提升显著。 [PR #32730](https://github.com/ggml-org/llama.cpp/pull/32730)

  > **影响：** llama.cpp SYCL 用户，XMX 性能提升。

- **SYCL 支持 MUL_MAT 权重缩放**：为 SYCL 后端添加设备端权重后缩放支持，此前拒绝带缩放的 op。 [PR #33385](https://github.com/ggml-org/llama.cpp/pull/33385)

  > **影响：** llama.cpp SYCL 用户，支持带缩放的 MUL_MAT。

### SGLang XPU

- **SGLang 支持 XPU 统一内存 HiCache**：为 XPU 添加统一内存 HiCache 支持，修复 CUDA 假设。 [PR #48600](https://github.com/sgl-project/sglang/pull/48600)

  > **影响：** SGLang XPU 用户，可使用统一内存 HiCache。

### HuggingFace Transformers

- **恢复 CPU/XPU 的 MegaBlocks MoE 内核**：恢复 MegaBlocks MoE 内核用于 MXFP4 GPT-OSS，修复之前的问题。 [PR #51614](https://github.com/huggingface/transformers/pull/51614)

  > **影响：** Transformers 用户，CPU/XPU 上 MXFP4 GPT-OSS 可用。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 从 Intel PPA 安装 xpu-smi：从 PPA 安装 xpu-smi [PR #51819](https://github.com/huggingface/transformers/pull/51819)

</details>

## 编译器与加速库

### Triton XPU 后端

- **重新合入 fp8 dot_scaled 块缩放 DPAS 降级**：重新合入此前因测试破坏 LTS CI 而被回滚的 #9055，修复 #8986。该改动将 fp8 tt.dot_scaled 降级为块缩放 DPAS，避免使用 fp8 DPAS。 [commit 873e21d](https://github.com/intel/intel-xpu-backend-for-triton/commit/873e21dfbb6f23d395f4fa572d3166d5042b310f) · [commit 3a675e2](https://github.com/intel/intel-xpu-backend-for-triton/commit/3a675e2a5683900feed1334667ac2278a13d4f5b)

  > **影响：** Triton Intel 后端用户可获得 fp8 点积缩放支持，但需注意 CI 稳定性。

- **修复常量折叠操作的属性翻译崩溃**：常量折叠导致编译时崩溃，因为检查了单个 LLVM 指令。通过添加常量折叠路径修复 TritonGEN 中的崩溃。 [commit 7269916](https://github.com/intel/intel-xpu-backend-for-triton/commit/72699162f89a2eab94f3e7af2800cb23629578c3)

  > **影响：** Triton Intel 后端用户，涉及常量折叠操作的编译不再崩溃。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 调整 store_boundary_clamp 测试断言条件：调整 store_boundary_clamp 测试断言 [commit 56a50ce](https://github.com/intel/intel-xpu-backend-for-triton/commit/56a50ce90b9dfd4d90f1cf6dc5405e9aceeadd4b)
- 将 Intel 环境变量等移出核心代码：Intel 定义移出核心代码 [commit a4b5554](https://github.com/intel/intel-xpu-backend-for-triton/commit/a4b5554dc6c5ed09b2f7c21b7c30364781f9a452)

</details>

### IntelLabs/Xe-Forge

<details class="news-minor">
<summary>1 项小改动</summary>

- Xe-Forge 修复 Codex 重试计数和默认截止时间：Xe-Forge 修复 Codex 重试逻辑 [commit 1344ccd](https://github.com/IntelLabs/X-Forge/commit/1344ccdf7089df16ecce239222a09d77f54b106f)

</details>

### torch-xpu-ops

- **向量化冲突布局二元运算并支持 SLM 转置**：引入 SLM 辅助的向量化内核，用于 FP16/BF16 二元逐元素运算，处理冲突输入布局。 [PR #6115](https://github.com/intel/torch-xpu-ops/pull/6115)

  > **影响：** torch-xpu-ops 用户，冲突布局二元运算性能提升。

<details class="news-minor">
<summary>其他 4 项小改动</summary>

- 合并 XPU 内核规则为单一清单：合并 XPU 内核规则清单 [PR #6547](https://github.com/intel/torch-xpu-ops/pull/6547)
- 更新 release-branching 技能以支持 xpu.txt 固定：更新 release-branching 技能 [PR #6500](https://github.com/intel/torch-xpu-ops/pull/6500)
- 添加构建和打包清单：添加构建打包清单 [PR #6543](https://github.com/intel/torch-xpu-ops/pull/6543)
- 清理 codegen 死代码：清理 codegen 死代码 [PR #6542](https://github.com/intel/torch-xpu-ops/pull/6542)

</details>

### vllm-xpu-kernels

- **修复 kv_cache 块步幅处理**：修复 indexer_k_quant_and_cache 在 kv_cache 块非连续时写入错误块的问题。 [PR #749](https://github.com/vllm-project/vllm-xpu-kernels/pull/749)

  > **影响：** vllm-xpu-kernels 用户，使用非连续 kv_cache 时正确性提升。

## 驱动、内核与图形栈

### Windows 驱动

<details class="news-minor">
<summary>1 项小改动</summary>

- Intel 无线驱动 24.90.0 发布：Intel 无线驱动 24.90.0 发布 [Guru3D](https://www.guru3d.com/download/download-intel-wireless-drivers-package/)

</details>
