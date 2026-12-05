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

- **支持 FP8 和 W4A16 MoE LoRA**：该改动基于 XpuFusedMoe 钩子，为原生 XPU 的 per-tensor FP8、128-block FP8 和对称 INT4 W4A16 专家启用 MoE LoRA，避免回退到 Triton 专家。 [PR #61310](https://github.com/vllm-project/vllm/pull/61310)

  > **影响：** 使用 vLLM XPU 且启用 MoE LoRA 的用户可获得更好的性能。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 修复单 PP 阶段测试中的设备类型硬编码：修复测试中的设备类型硬编码 [PR #71491](https://github.com/vllm-project/vllm/pull/71491)

</details>

### llama.cpp SYCL

- **OpenVINO 后端支持新模型和 Q2_0 量化**：llama.cpp 的 OpenVINO 后端修复 CI 问题，支持 Nemotron 3.5 Lightning、LFM3、Falcon-H1 等新模型，并添加 Q2_0 三元量化支持。 [PR #33652](https://github.com/ggml-org/llama.cpp/pull/33652)

  > **影响：** 使用 OpenVINO 后端的用户可运行更多模型并受益于新量化。

## 编译器与加速库

### torch-xpu-ops

- **修复 COO 到 CSR 转换对非连续索引的错误**：修复了 launch_convert_indices_from_coo_to_csr_xpu_kernel 直接使用输入原始数据指针而忽略非连续索引的问题，导致转换结果错误。 [PR #6455](https://github.com/intel/torch-xpu-ops/pull/6455)

  > **影响：** 使用非连续索引进行 COO 到 CSR 转换的 XPU 用户将获得正确结果。

- **为 whisper-tiny 启用精度模拟转换**：为 openai/whisper-tiny 的 fp16 推理精度作业启用 emulate_precision_casts，以修复 RMSE 过高问题。 [PR #6480](https://github.com/intel/torch-xpu-ops/pull/6480)

  > **影响：** 使用 whisper-tiny 的 XPU 用户可获得更准确的推理结果。

- **重写 roll 内核为单遍输出驱动**：用单遍输出驱动内核替换现有 roll 实现，支持任意维度，直接读取非连续输入并使用向量化输出存储。 [PR #5984](https://github.com/intel/torch-xpu-ops/pull/5984)

  > **影响：** 使用 roll 操作的 XPU 用户可能获得性能提升。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 取消跳过 SDPA flash-attention 失败模式测试：取消跳过 SDPA 失败模式测试 [PR #6490](https://github.com/intel/torch-xpu-ops/pull/6490)
- 重构 ForeachReduceKernels 为自由函数：重构 ForeachReduce 内核 [PR #5505](https://github.com/intel/torch-xpu-ops/pull/5505)

</details>

### XeStrata

- **XeStrata 发布新版本，规避 IGC 误编译**：XeStrata 发布 xe0.2.23-1 和 xe0.2.2-1，针对 Intel Arc B 系列、Lunar Lake 和 Panther Lake 在 Linux 上 IGC 2.27-2.30 的误编译问题，自动关闭受影响的优化，代价是短解码性能最多下降 10%。 [xe0.2.23-1](https://github.com/MistVVK/XeStrata/releases/tag/xe0.2.23-1) · [xe0.2.2-1](https://github.com/MistVVK/XeStrata/releases/tag/xe0.2.2-1)

  > **影响：** 使用受影响 GPU 和 IGC 版本的用户可升级 XeStrata 获得正确性。

- **修复旧架构构建中 INT8 joint_matrix 未保护路径**：修复在包含 sm_60/61/70 的构建中，需要 sm_72+ 的 INT8 joint_matrix 指令未被预处理器排除导致的编译失败。 [commit 42dfce4](https://github.com/MistVVK/XeStrata/commit/42dfce48734e9db3ca6adc3f1a732ec543816513)

  > **影响：** 支持旧 NVIDIA 架构的构建将恢复正常。

- **优化 qsa_decode_attn 的 SLM 和 softmax**：对 qsa_decode_attn 进行优化：使用 float4 和 XOR 交换消除 bank 冲突，整合 SLM 减少占用，并融合在线 softmax。 [commit 1649f4e](https://github.com/MistVVK/XeStrata/commit/1649f4e2ade43b5073360a5a3286e0d4ab22c303)

  > **影响：** 使用该内核的模型在 Intel GPU 上解码性能可能提升。

- **融合 IQ2_XS 内核并消除非 NVFP4 字节读取**：为 IQ2_XS 类型添加融合路径，并消除非 NVFP4 tail_scale 的字节读取，减少溢出。 [commit befdfcd](https://github.com/MistVVK/XeStrata/commit/befdfcd44a8c94fb77cc9f05e18197c610d1953f)

  > **影响：** 使用 IQ2_XS 量化模型的用户可能获得性能提升。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 拆分 iq_mmq 内核以加速构建：拆分 iq_mmq 内核编译单元 [commit 89084c6](https://github.com/MistVVK/XeStrata/commit/89084c665382e3c571832b529dfa0cf61c0ae883)
- 新增 PCIe 直接 VRAM 获取模式：新增 PCIe 直接 VRAM 获取 [commit a16c12c](https://github.com/MistVVK/XeStrata/commit/a16c12c87bda83bc9d344684fd3762b0b9662a00)

</details>

### Triton XPU 后端

- **移植上游 float8e4b15 上转换修复**：将上游 #11705 的修复移植到 Intel 后端，使 convert_custom_float8 将 float16 中间结果转换为请求类型，并拒绝 float4e2m1x2 和 float8e8m0fnu。 [commit a729e89](https://github.com/intel/intel-xpu-backend-for-triton/commit/a729e899f2ef2e4aac6e40e513fc5f4d7db1c411)

  > **影响：** 使用 float8e4b15 的 Triton 内核在 Intel GPU 上行为更正确。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 报告上游文件副本落后于原版：报告上游文件副本落后情况 [commit 0d68d0e](https://github.com/intel/intel-xpu-backend-for-triton/commit/0d68d0e754b6d1f5a06d4f386f83cc416a0b9dc4)
- 将 fused_sigmoid_mul 测试加入 GDN 套件：新增 fused_sigmoid_mul 测试 [commit 915dde8](https://github.com/intel/intel-xpu-backend-for-triton/commit/915dde8214a5f5281287f2dd36ffd90f07e6a3ed)

</details>

### IntelLabs/Xe-Forge

<details class="news-minor">
<summary>1 项小改动</summary>

- X-Forge 添加 Copilot 引擎和 MCP 服务器：X-Forge 集成 Copilot 和 MCP [commit f2e7e76](https://github.com/IntelLabs/X-Forge/commit/f2e7e763796a06f2029fc8fab54c0c74858c15a9)

</details>

### vllm-xpu-kernels

- **修复动态 per-tensor FP8 量化全零输入问题**：修复 dynamic_scaled_fp8_quant 在全零输入时返回 NaN 的问题，当 scale 为 0 时保持逆 scale 为 0。 [PR #746](https://github.com/vllm-project/vllm-xpu-kernels/pull/746)

  > **影响：** 使用全零输入进行 FP8 量化的用户将避免 NaN 错误。

## 驱动、内核与图形栈

### Linux 图形栈

- **Intel 显示驱动维护者离职**：Jani Nikula 在担任 i915 和 Xe 显示驱动维护者 12 年后宣布离职，并离开公司。 [Phoronix](https://www.phoronix.com/news/Jani-Nikula-Leaving-Intel)

  > **影响：** Intel 显示驱动的维护可能受影响，社区需关注后续维护安排。

- **Linux 7.5 默认启用 Nova Lake P 的 Xe3P 图形**：Linux 7.5 将 Nova Lake P 的 Xe3P 图形默认启用，不再需要 force_probe 参数。 [Phoronix](https://www.phoronix.com/news/Nova-Lake-P-Xe3P-Stable-7.5)

  > **影响：** Nova Lake P 用户开箱即用图形支持。
