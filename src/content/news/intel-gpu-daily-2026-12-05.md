---
title: "Intel GPU 技术生态日报 (2026-12-05)"
description: "vLLM XPU 支持 FP8 和 W4A16 MoE LoRA，不再回退 Triton；torch-xpu-ops 修复 COO 到 CSR 转换对非连续索引的错误；XeStrata 发布新版本，规避 IGC 2.27-2.30 的 …"
pubDate: "2026-12-05T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **vLLM XPU 支持 FP8 和 W4A16 MoE LoRA，不再回退 Triton** [详情 →](#vllm-xpu)
- <span class="news-badge news-badge--merged">Merged</span> **torch-xpu-ops 修复 COO 到 CSR 转换对非连续索引的错误** [详情 →](#torch-xpu-ops)
- <span class="news-badge news-badge--released">Released</span> **XeStrata 发布新版本，规避 IGC 2.27-2.30 的 GPU 代码误编译** [详情 →](#xestrata)

## 主流框架与上游集成

### vLLM XPU

- **支持 FP8 和 W4A16 MoE LoRA**：该改动基于 XpuFusedMoe 的 in-place hooks，使得 MoE LoRA 在原生 XPU 上支持 per-tensor FP8、128-block FP8 和对称 INT4 W4A16 专家。启用 --enable-lora 时不再回退到 Triton 专家。 [PR #61310](https://github.com/vllm-project/vllm/pull/61310)

  > **影响：** 使用 vLLM XPU 且启用 LoRA 的用户可获得原生性能，无需回退。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 修复单 PP 阶段测试在 XPU 上的设备类型硬编码：修复测试设备类型硬编码 [PR #71491](https://github.com/vllm-project/vllm/pull/71491)

</details>

### llama.cpp SYCL

<details class="news-minor">
<summary>1 项小改动</summary>

- llama.cpp OpenVINO 后端多项改进：llama.cpp OpenVINO 后端更新 [PR #33652](https://github.com/ggml-org/llama.cpp/pull/33652)

</details>

### SGLang XPU

- **SGLang XPU 在线量化 FP8 MoE 专家**：在加载时在线量化 MoE 专家，避免 BF16 峰值内存占用。此前 --quantization fp8 在未量化检查点上会先分配 BF16 专家再量化，导致加载峰值高。 [PR #52960](https://github.com/sgl-project/sglang/pull/52960)

  > **影响：** 减少 MoE 模型加载时的内存峰值，尤其对大型 MoE 模型有益。

### Strata

<details class="news-minor">
<summary>1 项小改动</summary>

- Strata 添加循环深度适配器支持：Strata 支持循环深度适配器 [PR #7673](https://github.com/Niko1221/Strata/pull/7673)

</details>

## 编译器与加速库

### torch-xpu-ops

- **修复 COO 到 CSR 转换对非连续索引的错误**：launch_convert_indices_from_coo_to_csr_xpu_kernel 直接使用输入数据的原始指针，忽略了索引可能非连续的情况，导致转换结果错误。修复后正确处理非连续索引。 [PR #6455](https://github.com/intel/torch-xpu-ops/pull/6455)

  > **影响：** 使用 torch-xpu-ops 进行稀疏矩阵转换且索引非连续的用户将得到正确结果。

- **重写 roll 为单遍输出驱动内核**：用单遍、输出驱动的 ShiftedCopyFunctor 替换现有 XPU roll 实现，可同时处理多个滚动维度，直接读取非连续输入，并使用向量化输出存储。 [PR #5984](https://github.com/intel/torch-xpu-ops/pull/5984)

  > **影响：** 提升 roll 操作的性能，尤其是多维和非连续输入场景。

<details class="news-minor">
<summary>其他 3 项小改动</summary>

- 取消跳过 SDPA flash-attention 失败模式测试：取消跳过 SDPA 失败模式测试 [PR #6490](https://github.com/intel/torch-xpu-ops/pull/6490)
- 为 whisper-tiny 基准启用 emulate_precision_casts：whisper-tiny 基准启用精度模拟 [PR #6480](https://github.com/intel/torch-xpu-ops/pull/6480)
- 重构 ForeachReduceKernels 为自由函数：重构 ForeachReduce 内核为自由函数 [PR #5505](https://github.com/intel/torch-xpu-ops/pull/5505)

</details>

### XeStrata

- **XeStrata 发布新版本规避 IGC 误编译**：XeStrata 是一个基于 SYCL 的推理引擎。新版本针对 Intel Arc B 系列、Lunar Lake 和 Panther Lake 在 Linux 上 IGC 2.27-2.30 的误编译问题，自动关闭受影响的优化，代价是短解码性能最多下降 10%。 [xe0.2.23-1](https://github.com/MistVVK/XeStrata/releases/tag/xe0.2.23-1) · [xe0.2.2-1](https://github.com/MistVVK/XeStrata/releases/tag/xe0.2.2-1)

  > **影响：** 使用 XeStrata 且受 IGC 误编译影响的用户应升级到最新版本。

- **修复旧架构构建中 INT8 joint_matrix 未防护路径**：在包含 sm_60/sm_61/sm_70 的构建中，需要 sm_72+ 的 INT8 joint_matrix 指令未被预处理器排除，导致编译失败。修复后正确防护。 [commit 42dfce4](https://github.com/MistVVK/XeStrata/commit/42dfce48734e9db3ca6adc3f1a732ec543816513)

  > **影响：** 修复了旧架构构建失败的问题。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 拆分 iq_mmq 编译单元以加速构建：拆分 iq_mmq 编译单元 [commit 89084c6](https://github.com/MistVVK/XeStrata/commit/89084c665382e3c571832b529dfa0cf61c0ae883)

</details>

### Triton XPU 后端

- **修复 DPAS 操作数经过通用转换布局的问题**：ReduceDataDuplication 将 convert_layout 转换为需要共享内存的 dot 操作数布局时，会生成显式的 local_alloc 和 local_load，但 DPAS 操作数未正确经过通用转换的布局，导致问题。该改动将 DPAS 操作数暂存到通用转换的布局中。 [commit 39cc155](https://github.com/intel/intel-xpu-backend-for-triton/commit/39cc1553e0525c29aed5f647eef1768e4eddb363)

  > **影响：** 修复了 #8890，影响使用 DPAS 的 Triton 内核的正确性。

<details class="news-minor">
<summary>其他 3 项小改动</summary>

- 报告上游文件副本落后于原版：新增上游文件落后报告机制 [commit 0d68d0e](https://github.com/intel/intel-xpu-backend-for-triton/commit/0d68d0e754b6d1f5a06d4f386f83cc416a0b9dc4)
- 将 fused_sigmoid_mul 测试加入 GDN 套件：新增 fused_sigmoid_mul 测试 [commit 915dde8](https://github.com/intel/intel-xpu-backend-for-triton/commit/915dde8214a5f5281287f2dd36ffd90f07e6a3ed)
- 移植上游 float8e4b15 upcast 修复：移植 float8e4b15 upcast 修复 [commit a729e89](https://github.com/intel/intel-xpu-backend-for-triton/commit/a729e899f2ef2e4aac6e40e513fc5f4d7db1c411)

</details>

### vllm-xpu-kernels

- **支持 XE2 BMG 上的双向掩码预填充**：为 varlen FlashAttention 添加 bidir_range 和 bidir_clamp 参数，并在 XE2 chunk prefill 的 LocalMask 内核中解析每个查询行的 key 区间。 [PR #747](https://github.com/vllm-project/vllm-xpu-kernels/pull/747)

  > **影响：** 支持双向掩码的注意力场景，如某些编码器-解码器模型。

- **修复动态 per-tensor FP8 量化全零输入问题**：dynamic_scaled_fp8_quant 对全零输入返回 FP8 最大值 448，但 scale 为 0，导致 1.0/scale 为 inf，0*inf 为 NaN。修复后当 scale 为 0 时保持倒数为 0。 [PR #746](https://github.com/vllm-project/vllm-xpu-kernels/pull/746)

  > **影响：** 修复了全零输入时的 NaN 问题，影响量化推理的正确性。

## 驱动、内核与图形栈

### Linux 图形栈

<details class="news-minor">
<summary>2 项小改动</summary>

- Intel 显示驱动维护者离职：Intel 显示驱动维护者离职 [Phoronix](https://www.phoronix.com/news/Jani-Nikula-Leaving-Intel)
- Linux 7.5 默认启用 Nova Lake P 的 Xe3P 图形：Linux 7.5 默认启用 Xe3P [Phoronix](https://www.phoronix.com/news/Nova-Lake-P-Xe3P-Stable-7.5)

</details>
