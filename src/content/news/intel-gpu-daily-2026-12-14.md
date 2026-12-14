---
title: "Intel GPU 技术生态日报 (2026-12-14)"
description: "Triton XPU 后端修复浮点扫描累加 -0.0 问题；llama.cpp SYCL 后端修复批量 GROUP_NORM 只写首元素问题"
pubDate: "2026-12-14T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **Triton XPU 后端修复浮点扫描累加 -0.0 问题** [详情 →](#triton-xpu-后端)
- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp SYCL 后端修复批量 GROUP_NORM 只写首元素问题** [详情 →](#llamacpp-sycl)

## 主流框架与上游集成

### llama.cpp SYCL

- **SYCL MoE MMVQ 支持多 token 批处理**：之前 MoE MMVQ 仅支持单 token，导致推测解码等批处理回退到更重的前缀路径。现支持 ne12<=8。 [PR #33903](https://github.com/ggml-org/llama.cpp/pull/33903)

  > **影响：** 推测解码等场景性能提升。

- **SYCL OUT_PROD 支持非连续 f32 src0**：SYCL 后端报告支持非连续 f32 src0，但内核断言，导致 llama-finetune 在 Intel GPU 上中止。现先收集到连续缓冲区再调用 oneMKL GEMM。 [PR #33544](https://github.com/ggml-org/llama.cpp/pull/33544)

  > **影响：** llama-finetune 用户受益。

- **SYCL GROUP_NORM 支持批量输入**：旧内核只写第一个元素，导致其余输出未初始化。现每个批次元素独立运行 GROUP_NORM。 [PR #33797](https://github.com/ggml-org/llama.cpp/pull/33797)

  > **影响：** 使用批量 GROUP_NORM 的用户受益。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- ESIMD 分组 GEMM 按 dpas 宽度独立设备镜像：优化 ESIMD GEMM 编译 [PR #34190](https://github.com/ggml-org/llama.cpp/pull/34190)

</details>

### SGLang XPU

- **XPU 固定 compressed-tensors 版本为 0.18.0**：pyproject_xpu.toml 未固定版本，导致解析到 0.19.0，而 0.19.0 移除了 actorder="group"，导致 XPU 上失败。现固定为 0.18.0。 [PR #56910](https://github.com/sgl-project/sglang/pull/56910)

  > **影响：** SGLang XPU 用户避免版本不兼容。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 更新 sglang-kernel-xpu 至 0.8.0：更新内核依赖 [PR #57970](https://github.com/sgl-project/sglang/pull/57970)

</details>

### Strata

<details class="news-minor">
<summary>4 项小改动</summary>

- TUI 更新 Qwen4 v3 时复用已安装 tokenizer：复用 tokenizer 避免更新失败 [PR #9575](https://github.com/Niko1221/Strata/pull/9575)
- 添加 UkisAI 的 Swift Qwen4 GSQ-RCO 构建：新增 Qwen4 模型选项 [PR #9455](https://github.com/Niko1221/Strata/pull/9455)
- 添加 SC117 的未审查 Qwen4 GSQ-RCO 构建：新增未审查模型选项 [PR #9579](https://github.com/Niko1221/Strata/pull/9579)
- 修复独立 Qwen4 的 has_vision() 判断：修复视觉能力判断 [PR #8952](https://github.com/Niko1221/Strata/pull/8952)

</details>

## 编译器与加速库

### Triton XPU 后端

- **保留浮点加法 shuffle scan 规避 -0.0 问题**：针对 #9237，tl.associative_scan 在 XPU 上对浮点 -0.0 累加返回 +0.0，CUDA 和 torch 行为不同。此改动保留 shuffle scan 作为规避，属于条件规避，根因未解决。 [commit 5fb6f34](https://github.com/intel/intel-xpu-backend-for-triton/commit/5fb6f34512b62612cba467554535a4e932a769e0)

  > **影响：** 使用 tl.cumsum 或 associative_scan 的浮点累加用户可能受影响，需注意结果差异。

- **isDivisible 证明嵌套循环归纳变量可整除**：修复描述符加载在嵌套循环的 stride-one 维度上无法获得 ttig.block_io 的问题。增强 isDivisible 对嵌套循环归纳变量的整除性证明。 [commit 1084621](https://github.com/intel/intel-xpu-backend-for-triton/commit/10846214ab2f0aa48c8494d936e3ee5387e03dae)

  > **影响：** 使用描述符加载的持久化 GEMM 内核可能获得更好的向量化。

- **保留分支内提升的 convert 在自身 yield 操作数上**：修复 RemoveLayoutConversions 在 scf.if 单分支回推布局转换时，新 convert 被放在错误位置的问题。 [commit e46ff48](https://github.com/intel/intel-xpu-backend-for-triton/commit/e46ff4859c209dcf35f9562af1fe8bfa80f9eda2)

  > **影响：** 涉及布局转换的 Triton 内核可能受益。

### torch-xpu-ops

- **foreach sigmoid 改用共享 SYCL 复数实现**：修复 Windows 上 complex64 的 foreach_sigmoid 测试失败，根因是 #4412 切换复数分支导致。改用共享 SYCL 复数 sigmoid 实现。 [PR #6364](https://github.com/intel/torch-xpu-ops/pull/6364)

  > **影响：** Windows XPU 上 complex64 的 foreach_sigmoid 用户受益。

- **向量化设备标量与内部广播并复用标量**：优化二元逐元素操作，当输入为单元素设备张量或 stride-zero 最内层时，使用共享向量化广播内核复用广播值。 [PR #6095](https://github.com/intel/torch-xpu-ops/pull/6095)

  > **影响：** 涉及此类输入的 XPU 操作性能提升。

- **向量化对齐内部行的二元逐元素操作**：当两个输入内部行连续且对齐时，向量化加载输入、应用 functor、打包输出。 [PR #6309](https://github.com/intel/torch-xpu-ops/pull/6309)

  > **影响：** 对齐输入的 XPU 二元操作性能提升。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- op_ut 测试仅限 XPU 并移除 CPU 类：调整测试配置 [PR #6517](https://github.com/intel/torch-xpu-ops/pull/6517)
- 修复 ut-check 中生成测试变体的误报 NOT RUN：修复测试匹配误报 [PR #6493](https://github.com/intel/torch-xpu-ops/pull/6493)

</details>

### vllm-xpu-kernels

- **MoE 小批量前缀和改用标量累加器**：升级构建栈后，moe_align_block_size 在 BMG 上小批量时静默返回 num_tokens_post_pad=0。改用标量累加器修复。 [PR #771](https://github.com/vllm-project/vllm-xpu-kernels/pull/771)

  > **影响：** 使用 MoE 小批量场景的 vLLM XPU 用户受益。

- **oneDNN matmul 尊重确定性算法设置**：当 torch.use_deterministic_algorithms(True) 时，XPU 上的 matmul 设置 oneDNN primitive 的确定性属性。 [PR #769](https://github.com/vllm-project/vllm-xpu-kernels/pull/769)

  > **影响：** 需要确定性计算的 XPU 用户受益。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 同步上游 norm/activation/quant 内核：同步上游内核 [PR #767](https://github.com/vllm-project/vllm-xpu-kernels/pull/767)

</details>

## 驱动、内核与图形栈

### Linux 图形栈

<details class="news-minor">
<summary>1 项小改动</summary>

- Intel coretemp 驱动重新获得维护者：coretemp 驱动恢复维护 [Phoronix](https://www.phoronix.com/news/Intel-coretemp-New-Maintainers)

</details>
