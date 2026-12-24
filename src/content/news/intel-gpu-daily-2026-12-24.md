---
title: "Intel GPU 技术生态日报 (2026-12-24)"
description: "SGLang XPU 图模式补齐 prefill/decode 支持；vllm-xpu-kernels 新增宽行 top-k 精确路径；Strata 修复 PCIe 探测睡眠回归并优化 Qwen4 预填充"
pubDate: "2026-12-24T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **SGLang XPU 图模式补齐 prefill/decode 支持** [详情 →](#sglang-xpu)
- <span class="news-badge news-badge--merged">Merged</span> **vllm-xpu-kernels 新增宽行 top-k 精确路径** [详情 →](#vllm-xpu-kernels)
- <span class="news-badge news-badge--merged">Merged</span> **Strata 修复 PCIe 探测睡眠回归并优化 Qwen4 预填充** [详情 →](#strata)

## 主流框架与上游集成

### SGLang XPU

- **SGLang XPU 图模式补齐 prefill/decode 支持**：重新合入此前被回退的 #54689，并适配上游 XPU 图相关改动，补齐 prefill 完整/可中断图与上下文感知 decode 图支持。修复了运行时初始化、后端隔离及元数据缺口。 [PR #60234](https://github.com/sgl-project/sglang/pull/60234)

  > **影响：** 使用 SGLang XPU 图模式的用户可获得更完整的 prefill/decode 图支持，提升性能与稳定性。

### Strata

- **Strata 加速 Qwen4 GGUF 提示投影**：Qwen4-35B-A3B 预填充现在共享 Q4_K 专家输出列的激活和，块读取归一化超连接输入，并使用 XMX 进行 DFlash 2 上下文投影，默认开启，B70 上 4K/32K 预填充分别提升 16.2% 和 14.0%。 [PR #11097](https://github.com/Niko1221/Strata/pull/11097)

  > **影响：** 使用 Strata 的 Qwen4 GGUF 用户可获得预填充性能提升。

- **Strata 融合 INT8 门控与 SwiGLU**：Qwen4-35B-A3B 预填充融合 INT8 gate/up 与 SwiGLU，并读取打包的 Q2_K/Q3_K 专家，默认开启，B70 上 4K 预填充提升 21.8%，32K 提升 16.7%。 [PR #11098](https://github.com/Niko1221/Strata/pull/11098)

  > **影响：** 使用 Strata 的 Qwen4 GGUF 用户可获得预填充性能提升。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- Strata 修复 PCIe 探测睡眠回归：Strata 修复 PCIe 探测睡眠回归 [PR #10852](https://github.com/Niko1221/Strata/pull/10852)

</details>

### Tessera

- **Tessera 启用旋转堆叠 trellis 矩阵乘**：为 DS4.1 的旋转 wo_a 启用堆叠 trellis 矩阵乘，新增专用 CUDA 规则，修复此前 Unsupported::Turned 错误。 [PR #4333](https://github.com/kindlingai/tessera/pull/4333)

  > **影响：** 使用 Tessera 的 CUDA 用户可受益于旋转堆叠 trellis 支持。

- **Tessera Metal 支持从文件加载专家**：在 Metal 上支持当模型大于内存时从文件加载路由专家，适用于 tessera-run 和 tessera-run-device。 [PR #4273](https://github.com/kindlingai/tessera/pull/4273)

  > **影响：** 使用 Tessera Metal 的用户可运行超出内存的模型。

### vLLM XPU

- **vLLM XPU 支持 MoE 序列并行**：为 Qwen3.5 MoE 模型启用融合 AG-GEMM/GEMM-RS 的序列并行，此前仅支持密集模型，MoE 模型仍使用全 token 残差流和全量 all-reduce。 [PR #73110](https://github.com/vllm-project/vllm/pull/73110)

  > **影响：** 使用 Qwen3.5 MoE 的 XPU 用户可受益于序列并行性能提升。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- vLLM 移动 AgGemm/GemmRs 到通用位置：vLLM 移动 AgGemm/GemmRs 到通用位置 [PR #77075](https://github.com/vllm-project/vllm/pull/77075)

</details>

### llama.cpp SYCL

- **llama.cpp OpenVINO 后端修复与模型更新**：修复 test-backend-ops 失败，增加音频输入和更多视觉模型支持，以及 gpt-oss-20b MoE 专家在 GPU 上的支持。 [PR #35655](https://github.com/ggml-org/llama.cpp/pull/35655)

  > **影响：** 使用 llama.cpp OpenVINO 后端的用户可获得修复和新模型支持。

## 编译器与加速库

### vllm-xpu-kernels

- **vllm-xpu-kernels 新增宽行 top-k 精确路径**：为 top_k_per_row_decode/prefill 增加基于 delegate 的宽行精确 top-k 路径，其他调用仍走现有内核。在 Intel Arc Pro B70 和 B60 上相比 main 有加速。 [PR #700](https://github.com/vllm-project/vllm-xpu-kernels/pull/700)

  > **影响：** 使用 vllm-xpu-kernels 的宽行 top-k 场景可获得精确结果和性能提升。

- **vllm-xpu-kernels 更新 XE3 注意力内核**：更新 XE3 全 FP8 chunk prefill 和 paged decode 内核，是替换 #773 的三个 PR 之一，按顺序合并。 [PR #781](https://github.com/vllm-project/vllm-xpu-kernels/pull/781)

  > **影响：** 使用 XE3 的 vLLM 用户可获得更新的注意力内核。

### inferzero

- **inferzero 修复精确模式并加速专家加载**：2026.12.23.02 修复 B 系列和 Alchemist 上的精确模式精度问题，并加速 RAM 中专家的生成。2026.12.23.01 优化 Qwen4 提示处理，使 Q4_K 混合器保持 4-bit 并走 int8 路径。 [2026.12.23.02](https://github.com/rizagp/inferzero/releases/tag/2026.12.23.02) · [2026.12.23.01](https://github.com/rizagp/inferzero/releases/tag/2026.12.23.01)

  > **影响：** 使用 inferzero 的 B 系列和 Alchemist 用户可获得精度修复和性能提升。

### TensorFold

<details class="news-minor">
<summary>1 项小改动</summary>

- TensorFold 1.4.9 拆分 Myelin/Hive 代码：TensorFold 1.4.9 拆分 Myelin/Hive 代码 [v1.4.9](https://github.com/ashhart/TensorFold/releases/tag/v1.4.9)

</details>

### Triton XPU 后端

- **Triton 后端 SPIR-V 探测缓存键改为 IGC**：将 SPIR-V 探测磁盘缓存键从 Level Zero 驱动版本改为实际加载的 IGC 版本，修复 #9371 中缓存误用问题。 [commit 828ac0c](https://github.com/intel/intel-xpu-backend-for-triton/commit/828ac0c38c987eb45fa97fc41629f25ef72e5e19)

  > **影响：** 使用不同 IGC 版本的用户可避免缓存冲突导致的错误。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- Triton 后端测试增加能力检查：Triton 后端测试增加能力检查 [commit 6a081c9](https://github.com/intel/intel-xpu-backend-for-triton/commit/6a081c943fc367d4bd1f0575c658dc632c832d40)

</details>

### torch-xpu-ops

<details class="news-minor">
<summary>2 项小改动</summary>

- torch-xpu-ops 引入 torchxpubot 设计文档：torch-xpu-ops 引入 torchxpubot 设计文档 [PR #6830](https://github.com/intel/torch-xpu-ops/pull/6830)
- torch-xpu-ops 机器人验证审查结论：torch-xpu-ops 机器人验证审查结论 [PR #6812](https://github.com/intel/torch-xpu-ops/pull/6812)

</details>

## 驱动、内核与图形栈

### Windows 驱动

- **Mesa 驱动为 Nova Lake-P Xe3P 添加 FP8 支持**：Intel 即将推出的 Nova Lake-P 集成显卡（Xe3P）已在 Linux 内核和图形栈中完成 FP8 支持启用。 [TechPowerUp](https://www.techpowerup.com/356070/intels-nova-lake-p-xe3p-graphics-gain-fp8-support-in-mesa-drivers)

  > **影响：** Linux 用户使用 Nova Lake-P 集成显卡时可获得 FP8 支持。

## 社区反馈

### 开源新项目雷达

<details class="news-minor">
<summary>3 项小改动</summary>

- Intel Arc Pro B70 推理食谱与测量记录：Intel Arc Pro B70 推理食谱与测量记录 [SergiioB/intel-arc-pro-b70-inference-cookbook](https://github.com/SergiioB/intel-arc-pro-b70-inference-cookbook)
- YAML 驱动的语言模型训练与对比工具：YAML 驱动的语言模型训练与对比工具 [supernovae/model-lab](https://github.com/supernovae/model-lab)
- project-maya 支持多模型本地推理：project-maya 支持多模型本地推理 [mw00/project-maya](https://github.com/mw00/project-maya)

</details>
