---
title: "Intel GPU 技术生态日报 (2026-12-18)"
description: "XPU 修复 frexp 与 embedding_bag 的数值正确性问题；vLLM 在 XPU 上启用 HiSparse 稀疏 MLA KV 卸载"
pubDate: "2026-12-18T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **XPU 修复 frexp 与 embedding_bag 的数值正确性问题** [详情 →](#torch-xpu-ops)
- <span class="news-badge news-badge--merged">Merged</span> **vLLM 在 XPU 上启用 HiSparse 稀疏 MLA KV 卸载** [详情 →](#vllm-xpu)

## 主流框架与上游集成

### vLLM XPU

- **在 XPU 上启用 HiSparse 稀疏 MLA KV 卸载**：HiSparse 是 DeepSeek-V3.2 的稀疏 MLA KV 卸载功能，目前仅支持 CUDA 类设备。共享运行时通过 HiSparseBackend 与设备通信，XPU 需要后端类。此 PR 添加了 XPU 后端。 [PR #68941](https://github.com/vllm-project/vllm/pull/68941)

  > **影响：** XPU 用户可以使用 HiSparse 进行稀疏 KV 卸载，提升 DeepSeek-V3.2 推理效率。

- **XPU W8A8 内核暴露 per-token FP8 输入量化键**：XPUW8A8Fp8LinearKernel 自行量化输入且不报告 input_quant_key，导致模型无法传入已由融合生产者（如 SiLU*mul 或 RMSNorm 融合 FP8 量化）量化过的激活。此 PR 暴露该键。 [PR #70189](https://github.com/vllm-project/vllm/pull/70189)

  > **影响：** XPU 上使用 W8A8 内核的模型可以避免重复量化，提升性能。

## 编译器与加速库

### torch-xpu-ops

- **回退 softmax 半精度归约顺序修复**：回退了 #6495 引入的 softmax half_to_float 归约顺序改动，因为该改动导致回归（见 #6732）。测试文件已重构，手动重新应用了测试变更，将 float16 从 XPU 的 test_softmax 中排除。 [PR #6733](https://github.com/intel/torch-xpu-ops/pull/6733)

  > **影响：** XPU 上 softmax 的 float16 测试被排除，回归问题可能未完全解决。

- **修复 XPU frexp 丢失 -0.0 符号**：torch.frexp(-0.0) 在 XPU 上返回尾数 +0.0，而 CPU 和 CUDA 返回 -0.0。原因是 IGC 的 frexp 内建函数对零输入返回字面量 +0.0。修复了该问题。 [PR #6655](https://github.com/intel/torch-xpu-ops/pull/6655)

  > **影响：** XPU 上使用 frexp 的用户将获得与 CPU/CUDA 一致的 -0.0 符号。

- **修复 embedding_bag max 模式返回 0 而非 -inf**：max 模式前向内核将运行最大值初始化为 -inf，并将 value_max[0] == -inf 视为空袋。这导致两个 bug：真实最大值为 -inf 的袋返回 0 而非 -inf；向量化输出仅检查 lane 0。修复了这些问题。 [PR #6671](https://github.com/intel/torch-xpu-ops/pull/6671)

  > **影响：** XPU 上使用 embedding_bag max 模式的用户将获得正确结果。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 同步测试文件以匹配上游泛化改动：同步测试文件以匹配上游泛化改动 [PR #6691](https://github.com/intel/torch-xpu-ops/pull/6691)
- 迁移 PhiloxDistributionFunctor 到 SYCL 自由函数：迁移 PhiloxDistributionFunctor 到 SYCL 自由函数 [PR #6377](https://github.com/intel/torch-xpu-ops/pull/6377)

</details>

### Triton XPU 后端

<details class="news-minor">
<summary>1 项小改动</summary>

- 为 storeDShared 添加 mayBeRedundant 参数：为 storeDShared 添加 mayBeRedundant 参数 [commit 7252d4a](https://github.com/intel/intel-xpu-backend-for-triton/commit/7252d4aa7824ddf24560e854f4a4b15580c3a28d)

</details>

## 驱动、内核与图形栈

### Linux 图形栈

<details class="news-minor">
<summary>1 项小改动</summary>

- Linux 7.5 将默认启用 Intel GPU D 系列：Linux 7.5 预览：Intel GPU D 系列默认启用 [Phoronix](https://www.phoronix.com/news/Linux-7.5-Feature-Preview)

</details>

### Windows 驱动

<details class="news-minor">
<summary>1 项小改动</summary>

- Intel 发布 Arc GPU 图形驱动 101.9263 Beta：Intel 发布 Arc GPU 图形驱动 101.9263 Beta [TechPowerUp](https://www.techpowerup.com/355882/intel-releases-arc-gpu-graphics-drivers-101-9263-beta)

</details>
