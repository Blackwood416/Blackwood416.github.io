---
title: "Intel GPU 技术生态日报 (2026-12-01)"
description: "Triton XPU 后端修复 2D block load 重复加载与 reduce 布局问题；OpenVINO 2026.5.0 发布，新增多模型与框架集成"
pubDate: "2026-12-01T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **Triton XPU 后端修复 2D block load 重复加载与 reduce 布局问题** [详情 →](#triton-xpu-后端)
- <span class="news-badge news-badge--released">Released</span> **OpenVINO 2026.5.0 发布，新增多模型与框架集成** [详情 →](#openvino)

## 主流框架与上游集成

### vLLM XPU

- **vLLM XPU 内核升级至 0.1.18 并调整 MoE 权重预处理**：将 XPU 内核版本提升至 0.1.18，并将 MoE 权重预处理从初始化阶段移至 process_weights_after_loading，以优化加载流程。 [PR #69826](https://github.com/vllm-project/vllm/pull/69826)

  > **影响：** 使用 vLLM XPU 的 MoE 模型用户将获得更高效的权重处理。

- **修复 Qwen3.5 GPTQ-Int4 在 Arc Pro B70 的 KV 缓存分配失败**：更新 Qwen3.5-27B 和 35B-A3B 的 GPTQ-Int4 配置，通过调整 TP 设置和减少 KV 缓存需求来解决引擎初始化时的内存分配失败。 [PR #70598](https://github.com/vllm-project/vllm/pull/70598)

  > **影响：** 在 Intel Arc Pro B70 上运行这些模型的用户将避免初始化失败。

### llama.cpp SYCL

- **修复 SYCL 批量 f16 matmul 的广播与步长问题**：修复两个 SYCL 批量 f16 MUL_MAT 错误：oneDNN 路径中广播批次时基指针错位导致对齐问题，以及 strided src1 的索引计算错误。 [PR #33214](https://github.com/ggml-org/llama.cpp/pull/33214)

  > **影响：** 使用 llama.cpp SYCL 后端进行批量 f16 矩阵乘法的用户将获得正确结果。

## 编译器与加速库

### Triton XPU 后端

- **共享相同偏移的 2D block load，消除冗余加载**：在特定配置下，tl.load 被降级为每个线程 16 个 2D block load，即使偏移相同。通过共享一个 block load 来减少冗余，修复 issue #8829。 [commit 89e443b](https://github.com/intel/intel-xpu-backend-for-triton/commit/89e443b01e6f5ef7e75db7e0683ccee5be3bdd52)

  > **影响：** 使用 Triton XPU 后端且触发该模式的用户将获得性能提升。

- **移植上游 reduceWithinWarps 修复到 Intel reduce 降级**：上游 #12984 在 reduceWithinWarps 中重新排序布局，即使没有 lane 持有归约轴。Intel 副本仍提前返回，导致仅 warp 持有归约轴时归约错误。移植该修复。 [commit fe26160](https://github.com/intel/intel-xpu-backend-for-triton/commit/fe261607204ef6d0855e0b473bd998767f9d3234)

  > **影响：** 使用 Intel Triton 后端进行特定归约操作的用户将获得正确结果。

### torch-xpu-ops

- **computeLinearIndex 使用密集步长修复 contiguity 检查**：PyTorch 在检查 contiguity 时忽略 size-1 维度，导致 strideBefore 计算错误。改用密集步长以正确计算线性索引，修复相关 issue。 [PR #6436](https://github.com/intel/torch-xpu-ops/pull/6436)

  > **影响：** 涉及 size-1 维度的张量操作将获得正确结果。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 同步上游测试泛化，移除本地包装器：同步测试文件并简化包装器 [PR #6410](https://github.com/intel/torch-xpu-ops/pull/6410) · [PR #6338](https://github.com/intel/torch-xpu-ops/pull/6338)

</details>

### OpenVINO

- **OpenVINO 2026.5.0 发布，新增多模型与 ASR 支持**：OpenVINO 2026.5.0 增加 MiniCPM5-2B、Qwen-Image-2.1 等新模型支持，并扩展框架集成；OpenVINO GenAI 同步发布 2026.5.0.0，新增 ASR 流水线。 [2026.5.0](https://github.com/openvinotoolkit/openvino/releases/tag/2026.5.0) · [2026.5.0.0](https://github.com/openvinotoolkit/openvino.genai/releases/tag/2026.5.0.0)

  > **影响：** 使用 OpenVINO 的用户可体验新模型和功能。

### Optimum-Intel

- **optimum-intel v2.3.0 发布，新增多模型支持**：optimum-intel 2.3.0 新增 Qwen3-TTS、Qwen3-ASR、SenseVoiceSmall、Qwen-Image-2.1 等模型支持，并集成 LTX 系列视频模型。 [v2.3.0](https://github.com/huggingface/optimum-intel/releases/tag/v2.3.0)

  > **影响：** 使用 Hugging Face 生态的 Intel 用户可体验新模型。

## 驱动、内核与图形栈

### Level Zero

<details class="news-minor">
<summary>1 项小改动</summary>

- pyzes 0.1.5 发布：pyzes 0.1.5 发布 [pyzes-v0.1.5](https://github.com/oneapi-src/level-zero/releases/tag/pyzes-v0.1.5)

</details>
