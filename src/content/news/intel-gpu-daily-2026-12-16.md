---
title: "Intel GPU 技术生态日报 (2026-12-16)"
description: "Triton XPU 用 BF16 内建函数修复 block 参数崩溃；vLLM XPU 修复 MoE 配置缺失 GROUP_SIZE_M 并重调 B60/B70"
pubDate: "2026-12-16T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **Triton XPU 用 BF16 内建函数修复 block 参数崩溃** [详情 →](#triton-xpu-后端)
- <span class="news-badge news-badge--merged">Merged</span> **vLLM XPU 修复 MoE 配置缺失 GROUP_SIZE_M 并重调 B60/B70** [详情 →](#vllm-xpu)

## 主流框架与上游集成

### vLLM XPU

- **修复 MoE 配置缺失 GROUP_SIZE_M 并重调 B60/B70**：24 个 Intel Arc Pro B60/B70 fused-MoE 配置文件缺少必需的 GROUP_SIZE_M 常量，导致内核无法运行。本 PR 补充该常量并重新调优配置。 [PR #73080](https://github.com/vllm-project/vllm/pull/73080)

  > **影响：** 使用 vLLM XPU 且依赖这些配置的用户将获得正确性和性能提升。

- **XPU 使用 Triton W4A16 内核处理 8-bit 层**：XPU 上 compressed-tensors WNA16 检查点若包含 8-bit 对称 int 层（如 lm_head）则无法加载。本 PR 让这些层使用 Triton W4A16 内核。属于功能增强。 [PR #72563](https://github.com/vllm-project/vllm/pull/72563)

  > **影响：** 使用 WNA16 检查点的 XPU 用户现在可以加载包含 8-bit 层的模型。

- **Qwen3.5 XPU 支持序列并行融合 AG+GEMM**：为 block FP8 检查点（如 Qwen3.5-27B-FP8）启用序列并行中的融合 all-gather + GEMM，此前仅 BF16 线性层支持。属于性能优化。 [PR #70557](https://github.com/vllm-project/vllm/pull/70557)

  > **影响：** 使用 Qwen3.5 FP8 模型的 XPU 用户可能获得性能提升。

- **修复 ARK int4 权重重打包到预分配存储**：修复 #69377，ARK 后处理 AutoRound int4 检查点导致 XPU 缓存分配器碎片化（Qwen3.6-27B 上约 9.6 GiB 保留未用），模型无法在单卡 Arc Pro B70 启动。本 PR 将每层权重重打包到预分配存储。 [PR #70446](https://github.com/vllm-project/vllm/pull/70446)

  > **影响：** 使用 AutoRound int4 模型的 XPU 用户可避免内存碎片问题。

### llama.cpp SYCL

- **SYCL 报告多 tile PVC 每 tile 内存并拒绝超限缓冲**：修复多 tile PVC 上每个 tile 报告全部内存的问题，仅统计本 tile 的内存模块，并对 PVC 和 BMG 应用 VRAM 检查。属于 bug 修复。 [PR #34435](https://github.com/ggml-org/llama.cpp/pull/34435)

  > **影响：** 多 tile PVC 用户将获得准确的内存报告和超限保护。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- SYCL XMX 启用系列：共享核心：XMX 启用中间步骤，共享核心 [PR #32733](https://github.com/ggml-org/llama.cpp/pull/32733)
- 修复 SYCL 激活函数测试失败：修复 SYCL 激活函数测试 [PR #34459](https://github.com/ggml-org/llama.cpp/pull/34459)

</details>

### SGLang XPU

- **SGLang XPU 支持 AutoRound MXFP 导出和加载**：通过 compressed-tensors 方案在 Intel XPU 上加载 AutoRound MXFP 导出，支持 BMG 上的 W4A16 和 CRI 上的 W4A4。属于功能增强。 [PR #35441](https://github.com/sgl-project/sglang/pull/35441)

  > **影响：** 使用 AutoRound MXFP 模型的 SGLang XPU 用户将获得支持。

### HuggingFace Transformers

<details class="news-minor">
<summary>1 项小改动</summary>

- 添加 XPU Gen 5 模型测试期望：添加 XPU Gen 5 测试期望 [PR #51668](https://github.com/huggingface/transformers/pull/51668)

</details>

## 编译器与加速库

### Triton XPU 后端

- **用 BF16 内建函数修复 block 参数崩溃**：移除了 #5935 中针对崩溃的 getDefiningOp() 规避，改用 __spirv_ConvertFToBF16INTEL 内建函数处理 block 参数的 RTNE f32 到 bf16 转换。该修复基于 #9285 的崩溃修复，属于真正的修复。 [commit fb42eda](https://github.com/intel/intel-xpu-backend-for-triton/commit/fb42eda89f4fec5c2c29f880f994d48a23fdd626)

  > **影响：** 使用 Triton XPU 后端且涉及 block 参数 FP8 转换的用户受益。

- **下沉单位维提升至降秩描述符存储**：扩展 foldReshapeIntoDescriptorStores 以处理通过 elementwise 操作的单位维提升，使 rank-2 累加器的提升能下沉到描述符存储中。属于优化。 [commit f6a3332](https://github.com/intel/intel-xpu-backend-for-triton/commit/f6a3332c83a4dc4ce806f1c2b17b51a9fc19f138)

  > **影响：** 使用 Triton XPU 且涉及描述符存储的用户可能获得性能提升。

- **按 IGC 线程表预算默认和自动 GRF**：修复 #9232，RegisterPressureAnalysis 对所有目标都使用 128 寄存器预算，现改为根据 IGC 的 threads-per-EU 表设置默认和自动 GRF 模式。属于 bug 修复。 [commit 17f7c4b](https://github.com/intel/intel-xpu-backend-for-triton/commit/17f7c4ba3400f2e1dcc4e60aa9c8c317d5594a2f)

  > **影响：** Triton XPU 用户可能获得更准确的寄存器分配和性能。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 更新 PyTorch pin 并移除补丁：更新 PyTorch pin 并移除补丁 [commit 400b4f3](https://github.com/intel/intel-xpu-backend-for-triton/commit/400b4f3df8c9e2058034150c2e44d889f2b3ef1a)
- 使用上游 Membar 求解器放置屏障：改用上游 Membar 求解器 [commit 152ad57](https://github.com/intel/intel-xpu-backend-for-triton/commit/152ad57686cbc48180bc459db1722320bd3cef79)

</details>

### torch-xpu-ops

- **回滚 XPU heaviside NaN 传播改动**：回滚 #6650 的 NaN 传播改动，因为上游 pytorch/pytorch#209052 尚未合入，合并会导致 16 个 heaviside 单元测试失败。属于等待上游的临时回滚。 [PR #6674](https://github.com/intel/torch-xpu-ops/pull/6674)

  > **影响：** 依赖 XPU heaviside 行为的用户暂时回到旧行为。

- **优化 unfold_backward XPU 内核**：优化 unfold_backward_kernel，保留上游 stride-aware TensorIterator 回退路径，支持所有数据类型。属于性能优化。 [PR #5958](https://github.com/intel/torch-xpu-ops/pull/5958)

  > **影响：** 使用 unfold_backward 的 XPU 用户可能获得性能提升。

- **优化 im2col XPU 内核并修复初始化**：优化 im2col_kernel，保留上游 per-image 实现作为回退，并修复初始输出分配问题。属于性能优化和 bug 修复。 [PR #5959](https://github.com/intel/torch-xpu-ops/pull/5959)

  > **影响：** 使用 im2col 的 XPU 用户可能获得性能提升和正确性修复。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 同步测试文件至上游泛化改动：测试文件同步，跳过改为取消选择 [PR #6651](https://github.com/intel/torch-xpu-ops/pull/6651)
- BatchNorm 内核迁移至 SYCL 自由函数：BatchNorm 内核迁移至 SYCL 自由函数 [PR #5326](https://github.com/intel/torch-xpu-ops/pull/5326)

</details>

### vllm-xpu-kernels

- **HiSparse 绑定状态行并消除槽失效竞争**：修复 HiSparse 中状态行索引可能越界的问题，并使槽失效操作无竞争。属于 bug 修复。 [PR #776](https://github.com/vllm-project/vllm-xpu-kernels/pull/776)

  > **影响：** 使用 HiSparse 的 vLLM XPU 用户可能获得稳定性和正确性提升。

- **暴露 XpuFusedMoe.apply_experts 和模块化 API**：公开 XpuFusedMoe.apply_experts 并模块化 GEMM/act/quant API，便于外部使用。属于功能增强。 [PR #758](https://github.com/vllm-project/vllm-xpu-kernels/pull/758)

  > **影响：** 开发者可更灵活地使用 MoE 内核。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 默认 Xe2 AOT 目标改为 pvc 和 bmg：调整 Xe2 AOT 目标减小库体积 [PR #770](https://github.com/vllm-project/vllm-xpu-kernels/pull/770)

</details>
