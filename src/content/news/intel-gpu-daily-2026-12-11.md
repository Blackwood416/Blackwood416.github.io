---
title: "Intel GPU 技术生态日报 (2026-12-11)"
description: "XPU 支持可扩展 KV cache，提升长序列推理内存效率；vLLM XPU 修复 LayerNorm 批处理不变性，确保不同 batch 下结果一致"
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

- <span class="news-badge news-badge--merged">Merged</span> **XPU 支持可扩展 KV cache，提升长序列推理内存效率** [详情 →](#vllm-xpu)
- <span class="news-badge news-badge--merged">Merged</span> **vLLM XPU 修复 LayerNorm 批处理不变性，确保不同 batch 下结果一致** [详情 →](#vllm-xpu)

## 主流框架与上游集成

### vLLM XPU

- **修复 XPU LayerNorm 批处理不变性**：在 VLLM_BATCH_INVARIANT=1 下，Qwen3-VL-2B 的 batch 不变性测试失败，3/4 请求的 logprobs 在 batch 1 和 batch N 不同。根因是 XPU 上 torch 2.14.0 的原生 layer_norm 使用不同的归约路径，导致数值差异。 [PR #65154](https://github.com/vllm-project/vllm/pull/65154)

  > **影响：** 使用 VLLM_BATCH_INVARIANT 的 XPU 用户将获得一致的推理结果。

- **修复 Qwen3.5 MTP 的 draft 步骤路由和本地 argmax**：XPU 上 Qwen3.5 的多模块 MTP drafter 将 spec_step_idx 传递给模型前向和本地 argmax，但 XPU 模型包装器在 forward 中丢弃了步骤，导致预测器总是选择模块 0。修复后正确传递步骤。 [PR #72624](https://github.com/vllm-project/vllm/pull/72624)

  > **影响：** 修复 Qwen3.5 MTP 在 XPU 上的推理正确性。

- **XPU 支持可扩展 KV cache**：在 XPU 上启用可扩展 KV cache：使用 VMM 保留地址范围，预热后提交物理页，并根据 XPU 图捕获后的实际空闲内存调整缓存大小。 [PR #65280](https://github.com/vllm-project/vllm/pull/65280)

  > **影响：** XPU 上的长序列推理内存效率提升，减少 KV cache 碎片。

### HuggingFace Transformers

<details class="news-minor">
<summary>1 项小改动</summary>

- 为 5 个模型在 XPU 上添加预期输出：添加 XPU 测试预期输出 [PR #51918](https://github.com/huggingface/transformers/pull/51918)

</details>

## 编译器与加速库

### vllm-xpu-kernels

- **合入 Xe3P MoE 内核，覆盖分组 GEMM 与融合门控**：将内部树的 MoE 工作（#583 之后）迁移到上游，涵盖 XpuFusedMoe 调用的所有内核，包括 Xe3P 分组 GEMM 和融合 gate/up 操作。路由（top-k）内核不在本次变更中。 [PR #759](https://github.com/vllm-project/vllm-xpu-kernels/pull/759)

  > **影响：** 使用 Xe3P 的 MoE 推理性能可能提升，但需验证正确性。

- **添加 SYCL HiSparse 算子**：为 vLLM 的 HiSparse（DeepSeek-V3.2 的稀疏 MLA KV 卸载）添加 SYCL 实现，使 XPU 可以运行 HiSparse。HiSparse 将大部分 MLA KV 保留在固定主机内存，仅保留小部分热缓冲区。 [PR #750](https://github.com/vllm-project/vllm-xpu-kernels/pull/750)

  > **影响：** XPU 用户可使用 HiSparse 特性，减少 KV cache 内存占用。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- MoE 配方从 dtype 推断并移除 W4A8 环境变量：MoE 配方自动推断 [PR #762](https://github.com/vllm-project/vllm-xpu-kernels/pull/762)

</details>

### Triton XPU 后端

- **避免将寄存器数少于通道数的布局转换降为子组洗牌**：修复 #8970：自 #8277 起，Inductor 深度卷积反向权重模板（BLOCK_M=512 等）在布局转换时，如果寄存器数少于通道数，会错误地降为子组洗牌，导致问题。此补丁禁止这种降级。 [commit eceb991](https://github.com/intel/intel-xpu-backend-for-triton/commit/eceb991383611e33447abf8ceffb8b7e05667117)

  > **影响：** 修复深度卷积反向权重模板在特定配置下的错误，可能影响相关模型训练。

- **在 32 字节 GRF 平台禁用 SIMD32 子组块 IO**：IGC 在 32 字节 GRF 的 GPU（如 DG1、TGL、ADL、DG2/A770、MTL）上拒绝 SIMD32 子组块读写，此补丁确保这些平台不使用 SIMD32 块 IO，以避免错误。 [commit 8e5858c](https://github.com/intel/intel-xpu-backend-for-triton/commit/8e5858c22ae8058fff51d67a33f0927c0bc742ef)

  > **影响：** 修复 Windows Arc A770 上的 'Block reads not supported in SIMD32' 问题。

<details class="news-minor">
<summary>其他 3 项小改动</summary>

- 后端和启动器处理无键主机张量描述符：支持无键主机张量描述符 [commit f717fc5](https://github.com/intel/intel-xpu-backend-for-triton/commit/f717fc57a54867e87507d5e4ca693c4cdf938d02)
- 为 SGLang 内核添加测试：添加 SGLang 内核测试 [commit c37bf55](https://github.com/intel/intel-xpu-backend-for-triton/commit/c37bf5529ad2eeafd2d30c47fd481c277b39958a)
- 取消跳过 GDN 测试：重新启用 GDN 测试 [commit 32e3138](https://github.com/intel/intel-xpu-backend-for-triton/commit/32e3138e148b55ef575fbb83f34155630aaa0fea)

</details>

### IntelLabs/Xe-Forge

<details class="news-minor">
<summary>3 项小改动</summary>

- Xe-Forge 知识库新增 CPU AI 算子配方：新增 CPU AI 算子知识库 [commit 0f9bb7c](https://github.com/IntelLabs/X-Forge/commit/0f9bb7c4c232339097f36ff733ccf5bdb81d4ab6)
- 原生引擎默认每个解码步骤一个并行区域：原生引擎解码并行区域调整 [commit 229577e](https://github.com/IntelLabs/X-Forge/commit/229577e56241da97c86f03fd481fca1285e46373)
- 知识库添加主机解码模式：知识库添加主机解码模式 [commit d63a123](https://github.com/IntelLabs/X-Forge/commit/d63a1230df5c9088a60ff8df9350453593891388)

</details>

### torch-xpu-ops

- **三角算子内核支持超过 UINT32_MAX 线程**：修复 #2194：SYCL 内核的线程数不能超过 unsigned int32 最大值。通过调整编译标志，允许三角算子内核启动更多线程。 [PR #6567](https://github.com/intel/torch-xpu-ops/pull/6567)

  > **影响：** 大型矩阵三角运算可在 XPU 上使用更多线程，提升性能。

- **放宽 LayerNorm 反向两阶段归约限制**：两阶段路径的调度已改为基于占用率，因此移除旧的 'occupancy < 50%' 限制。此更改在代表性形状上带来设备时间收益。 [PR #6576](https://github.com/intel/torch-xpu-ops/pull/6576)

  > **影响：** LayerNorm 反向在更多形状下使用两阶段归约，可能提升性能。

- **修复 XPU max/min 元素级内核的 dtype 提升**：maximum_kernel 和 minimum_kernel 使用输出 dtype 而不是 common_dtype 进行分发，导致混合 dtype 输入（如 maximum(int8, int32)）结果错误。修复为使用 common_dtype。 [PR #6099](https://github.com/intel/torch-xpu-ops/pull/6099)

  > **影响：** 修复混合 dtype 输入下 max/min 运算的错误结果。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 添加技能 README 和 PR 描述规则：添加技能文档和 PR 规则 [PR #6568](https://github.com/intel/torch-xpu-ops/pull/6568)

</details>

### XeStrata

<details class="news-minor">
<summary>1 项小改动</summary>

- 修复 NVPTX 旧架构的 release 原子存储问题：修复 NVPTX 旧架构原子存储 [commit d2094de](https://github.com/MistVVK/XeStrata/commit/d2094def00b2ff1dd1b433ce472461d8b8f12565)

</details>

## 驱动、内核与图形栈

### Linux 图形栈

- **Linux 7.5 将 Intel GPU D 系列驱动视为稳定**：Linux 7.5 内核的 Xe 驱动将不再隐藏 Intel GPU D 系列（Crescent Island）企业 AI 加速器，将其视为稳定硬件。 [Phoronix](https://www.phoronix.com/news/Linux-7.5-Intel-CRI-Stable)

  > **影响：** 使用 Crescent Island 的企业用户可在 Linux 7.5 中获得稳定驱动支持。
