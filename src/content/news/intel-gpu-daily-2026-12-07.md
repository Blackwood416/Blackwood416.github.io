---
title: "Intel GPU 技术生态日报 (2026-12-07)"
description: "Triton Intel 后端移除 llvm.intr.assume 规避 BMG 挂起；llama.cpp SYCL 修复大上下文 Inkling 崩溃"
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

- <span class="news-badge news-badge--workaround">Workaround</span> **Triton Intel 后端移除 llvm.intr.assume 规避 BMG 挂起** [详情 →](#triton-xpu-后端)
- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp SYCL 修复大上下文 Inkling 崩溃** [详情 →](#llamacpp-sycl)

## 主流框架与上游集成

### llama.cpp SYCL

- **修复 SYCL 大上下文 Inkling 崩溃**：Inkling 模型的查找步骤构建位置偏置表，表大小随上下文和批次增长，16k+ 提示和 512+ ubatch 时导致崩溃。该提交修复了此问题。 [PR #33657](https://github.com/ggml-org/llama.cpp/pull/33657)

  > **影响：** 使用 SYCL 后端运行 Inkling 模型且上下文较大或批次较大的用户。

<details class="news-minor">
<summary>其他 4 项小改动</summary>

- SYCL 后端支持 GGML_OP_TOP_K_MASK：SYCL 后端支持 GGML_OP_TOP_K_MASK [PR #33697](https://github.com/ggml-org/llama.cpp/pull/33697)
- 添加 DLL 依赖检查脚本：添加 DLL 依赖检查脚本 [PR #32134](https://github.com/ggml-org/llama.cpp/pull/32134)
- XMX 兼容层第一部分：XMX 兼容层第一部分 [PR #32728](https://github.com/ggml-org/llama.cpp/pull/32728)
- 转换脚本文件为 Windows CRLF：转换脚本文件为 Windows CRLF [PR #32457](https://github.com/ggml-org/llama.cpp/pull/32457)

</details>

### vLLM XPU

<details class="news-minor">
<summary>5 项小改动</summary>

- 容忍 top-k 近似平局：容忍 top-k 近似平局 [PR #71475](https://github.com/vllm-project/vllm/pull/71475)
- 启用回调序列化测试：启用回调序列化测试 [PR #72344](https://github.com/vllm-project/vllm/pull/72344)
- 发布 vllm-xpu-kernels wheel 并统一索引：发布 vllm-xpu-kernels wheel [PR #71211](https://github.com/vllm-project/vllm/pull/71211)
- 升级 auto-round-lib 到 0.17.0：升级 auto-round-lib 到 0.17.0 [PR #71046](https://github.com/vllm-project/vllm/pull/71046)
- 实现 pyzes 平台并启用自动 NUMA 绑定：实现 pyzes 平台并启用自动 NUMA 绑定 [PR #69845](https://github.com/vllm-project/vllm/pull/69845)

</details>

### HuggingFace Transformers

<details class="news-minor">
<summary>1 项小改动</summary>

- 扩展加速器测试覆盖到 XPU：扩展加速器测试覆盖到 XPU [PR #51719](https://github.com/huggingface/transformers/pull/51719)

</details>

### SGLang XPU

<details class="news-minor">
<summary>1 项小改动</summary>

- 更新 XPU 和 CPU Docker 版本到 v1.0.0：更新 XPU 和 CPU Docker 版本 [PR #55853](https://github.com/sgl-project/sglang/pull/55853)

</details>

## 编译器与加速库

### Triton XPU 后端

- **移除 llvm.intr.assume 规避 BMG 挂起**：该提交在将内核交给 LLVM 前移除 llvm.intr.assume，作为对 #9084 的规避。该问题导致 BMG 在自动调优 Inductor bmm 模板时挂起。由于 #8579 后 tl.assume 事实会保留到 LLVM，此改动属于上层绕行，根因未解决。 [commit a1d3c4c](https://github.com/intel/intel-xpu-backend-for-triton/commit/a1d3c4c7ae54f9e6c06598dd529921f4cfdc0a30)

  > **影响：** 使用 BMG 且涉及 bmm 模板自动调优的用户可能受益，但根本问题仍在。

- **恢复描述符块形状验证并保留转置 2D 加载**：重新合入上游描述符块形状验证器，并调整 Intel 转置描述符加载以符合更严格的形状检查。此前的 #9046 回退了该验证器。 [commit 6a2dea8](https://github.com/intel/intel-xpu-backend-for-triton/commit/6a2dea87fc699a297ef54f4d6a5e8696cfef27ef)

  > **影响：** 使用转置 2D 块加载的 Triton Intel 后端用户。

- **fp8 dot_scaled 降级到块缩放 DPAS**：修复 #8986：当目标支持块缩放 DPAS 但不支持 fp8 DPAS 时，将 fp8 tt.dot_scaled 降级到块缩放 DPAS。 [commit 6bb7204](https://github.com/intel/intel-xpu-backend-for-triton/commit/6bb72047a66d9305769ec381bedef6af471a6f2d)

  > **影响：** 使用 fp8 且目标不支持 fp8 DPAS 的 Triton Intel 后端用户。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- ReassociateDotScale 跳过 fp8 操作数：ReassociateDotScale 跳过 fp8 操作数 [commit e4596b3](https://github.com/intel/intel-xpu-backend-for-triton/commit/e4596b383a605a14ca983dfe8b9a808ef81c8cfb)

</details>

### torch-xpu-ops

<details class="news-minor">
<summary>1 项小改动</summary>

- ReduceKernel 迁移到 SYCL 自由函数：ReduceKernel 迁移到 SYCL 自由函数 [PR #6346](https://github.com/intel/torch-xpu-ops/pull/6346)

</details>

### vllm-xpu-kernels

<details class="news-minor">
<summary>2 项小改动</summary>

- 接受 bfloat16/float16 作为未量化缓存类型：接受 bfloat16/float16 作为未量化缓存类型 [PR #754](https://github.com/vllm-project/vllm-xpu-kernels/pull/754)
- 重打包 AWQ MoE 权重以匹配 fused_moe 布局：重打包 AWQ MoE 权重 [PR #484](https://github.com/vllm-project/vllm-xpu-kernels/pull/484)

</details>

## 驱动、内核与图形栈

### Linux 图形栈

<details class="news-minor">
<summary>1 项小改动</summary>

- Wildcat Lake R 首个 Linux 补丁出现：Wildcat Lake R 首个 Linux 补丁 [Phoronix](https://www.phoronix.com/news/Intel-Wildcat-Lake-R-Linux)

</details>
