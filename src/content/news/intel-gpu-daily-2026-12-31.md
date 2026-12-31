---
title: "Intel GPU 技术生态日报 (2026-12-31)"
description: "llama.cpp SYCL 修复 bf16 对齐与 SSM_CONV 视图输入问题；SGLang 为 XPU GDN 内核补充缺失 barrier 并更新内核包"
pubDate: "2026-12-31T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp SYCL 修复 bf16 对齐与 SSM_CONV 视图输入问题** [详情 →](#llamacpp-sycl)
- <span class="news-badge news-badge--merged">Merged</span> **SGLang 为 XPU GDN 内核补充缺失 barrier 并更新内核包** [详情 →](#triton-xpu-后端)

## 主流框架与上游集成

### llama.cpp SYCL

- **修复 bf16 在 oneDNN 路径的对齐问题**：在 ggml_sycl_op_mul_mat_sycl 中，bf16 快速路径在 row_diff==1 && ne10==1 时进入 oneDNN 路径，但未检查 src0_dd_i 是否 4 字节对齐，导致潜在错误。此 PR 增加对齐检查，不满足时回退到非 DNN 路径。 [PR #36010](https://github.com/ggml-org/llama.cpp/pull/36010)

  > **影响：** 使用 llama.cpp SYCL 后端且触发 m=1,k=1 矩阵乘的用户，修复可能避免错误结果。

- **修复 OpenVINO 后端 SSM_CONV 视图输入处理**：上游新增了 ssm_conv 视图输入的测试用例，原翻译器未处理视图输入。此 PR 使用 process_view_input_new 解析视图，使 SSM_CONV 能正确处理非连续输入。 [PR #36373](https://github.com/ggml-org/llama.cpp/pull/36373)

  > **影响：** 使用 llama.cpp OpenVINO 后端且模型包含 SSM_CONV 视图输入的用户，修复可能避免错误结果。

- **修复 SYCL 后端 SSM_CONV 非连续输入问题**：SYCL 后端 SSM_CONV 计算序列距离时使用 ncs * d_inner 而忽略 nb[2]，当输入是视图且序列间有间隔时，从第二个序列起读取错误数据。此 PR 修复了索引计算，正确处理非连续输入。 [PR #36144](https://github.com/ggml-org/llama.cpp/pull/36144)

  > **影响：** 使用 llama.cpp SYCL 后端且模型包含 SSM_CONV 视图输入的用户，修复可能避免错误结果。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 替换废弃 barrier 为 group_barrier 并整理警告：替换废弃 barrier 为 group_barrier 并整理警告 [PR #35472](https://github.com/ggml-org/llama.cpp/pull/35472)
- 移除抑制编译器警告的 pragma：移除抑制编译器警告的 pragma [PR #35830](https://github.com/ggml-org/llama.cpp/pull/35830)

</details>

### SGLang XPU

- **更新 sglang-kernel-xpu 至 0.9.0**：将 sglang-kernel-xpu 更新到 0.9.0 版本，包含内核改进和修复。测试套件通过，确保 XPU 后端兼容性。 [PR #62355](https://github.com/sgl-project/sglang/pull/62355)

  > **影响：** 使用 SGLang XPU 后端的用户，升级后可能获得性能改进和错误修复。

### vLLM XPU

- **在 XPU 上启用 DFlash2 Triton 内核**：vLLM 的 qwen3_dflash2 模型中，_grouped_conv 和 _score_edges 原本仅在 CUDA 上使用 Triton 内核，XPU 回退到 Python 实现。此 PR 扩展条件以支持 XPU，使 XPU 也能使用 Triton 内核加速。 [PR #72147](https://github.com/vllm-project/vllm/pull/72147)

  > **影响：** 使用 vLLM XPU 后端且运行 Qwen3 DFlash2 模型的用户，性能可能提升。

## 编译器与加速库

### Triton XPU 后端

- **为 XPU GDN chunk 内核补充缺失 barrier**：SGLang 的 XPU GDN 内核在每个 chunk 结束时将 h 存储到全局内存，并在下一个 chunk 开始时重新加载，但 warp 间行分配不同且缺少 barrier，可能导致数据竞争。此 PR 添加缺失的 barrier 以确保同步。 [commit 6349128](https://github.com/intel/intel-xpu-backend-for-triton/commit/6349128373118aa1ae5e9c71aa9211063e4ea6df)

  > **影响：** 使用 SGLang XPU 后端且运行 GDN 模型的用户，修复可能避免数据竞争导致的错误结果。

### inferzero

<details class="news-minor">
<summary>1 项小改动</summary>

- inferzero 发布 2026.12.30.01：inferzero 发布 2026.12.30.01 [2026.12.30.01](https://github.com/rizagp/inferzero/releases/tag/2026.12.30.01)

</details>

### IntelLabs/X-Forge

<details class="news-minor">
<summary>2 项小改动</summary>

- X-Forge 阶段循环改进：X-Forge 阶段循环改进 [commit 9826eac](https://github.com/IntelLabs/X-Forge/commit/9826eacda087781619b7087f6dcb7e93080037e4)
- X-Forge 捕获解析缩放操作：X-Forge 捕获解析缩放操作 [commit a6d4d43](https://github.com/IntelLabs/X-Forge/commit/a6d4d43ca58ca09eecbee76ee1cd28cbc75e55b5)

</details>
