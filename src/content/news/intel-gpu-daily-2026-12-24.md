---
title: "Intel GPU 技术生态日报 (2026-12-24)"
description: "SGLang XPU 图模式补齐 prefill/decode 支持；vllm-xpu-kernels 新增宽行 top-k 精确路径；Strata 修复 ASPM 睡眠回归，解码性能提升"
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
- <span class="news-badge news-badge--merged">Merged</span> **Strata 修复 ASPM 睡眠回归，解码性能提升** [详情 →](#strata)

## 主流框架与上游集成

### SGLang XPU

- **XPU 图模式补齐 prefill/decode 支持**：重新合入此前被回退的 #54689，并与上游 XPU 图相关改动对齐，补齐了运行时初始化、后端隔离及 decode/prefill 元数据缺口。 [PR #60234](https://github.com/sgl-project/sglang/pull/60234)

  > **影响：** SGLang XPU 用户可受益于更完整的图模式支持，提升推理性能。

### Strata

<details class="news-minor">
<summary>1 项小改动</summary>

- 修复 probe_pcie_h2d_gbps ASPM 睡眠回归：修复 ASPM 睡眠回归，性能提升 [PR #10852](https://github.com/Niko1221/Strata/pull/10852)

</details>

### Tessera

- **Tessera 支持 GLM-5.4 循环解码器**：Tessera v0.8.22 合入 GLM-5.4 循环 MLA 解码器支持，并支持混合 MXFP4/FP8 检查点加载。 [PR #4358](https://github.com/kindlingai/tessera/pull/4358) · [v0.8.22](https://github.com/kindlingai/tessera/releases/tag/v0.8.22)

  > **影响：** 使用 Tessera 的 GLM-5.4 用户可启用新解码器。

### vLLM XPU

- **vLLM XPU 支持 MoE 序列并行**：为 Qwen3.5 MoE 模型添加融合 AG-GEMM/GEMM-RS 的序列并行支持，此前仅密集模型支持。 [PR #73110](https://github.com/vllm-project/vllm/pull/73110)

  > **影响：** Qwen3.5 MoE 用户可受益于序列并行。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- vLLM 移动 AgGemm/GemmRs 到公共目录：vLLM 移动 AgGemm/GemmRs 到公共目录 [PR #77075](https://github.com/vllm-project/vllm/pull/77075)

</details>

## 编译器与加速库

### vllm-xpu-kernels

- **topk_per_row 增加宽行精确路径**：为 top_k_per_row_decode/prefill 增加针对少量宽行的精确 top-k 路径，其余调用保持原内核不变。在 Arc Pro B70/B60 上启动墙钟时间有加速。 [PR #700](https://github.com/vllm-project/vllm-xpu-kernels/pull/700)

  > **影响：** 使用 vllm-xpu-kernels 的 vLLM XPU 用户，在宽行场景下可能获得性能提升。

- **新增 memcpy_batch_async 支持 CPU KV 卸载**：为 vLLM 的 CPU KV 卸载添加批量异步内存拷贝，匹配 CUDA 的 cuMemcpyBatchAsync。 [PR #787](https://github.com/vllm-project/vllm-xpu-kernels/pull/787)

  > **影响：** vLLM XPU 用户使用 CPU 卸载时可获得性能提升。

- **XE3 注意力内核更新拆分合入**：将 XE3 注意力内核更新拆分为三个 PR 合入，本 PR 更新全 FP8 chunk prefill 和 paged decode。 [PR #781](https://github.com/vllm-project/vllm-xpu-kernels/pull/781)

  > **影响：** XE3 用户可获得更新的注意力内核。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 移除 FORCE_XE3P_KERNEL 覆盖：移除 XE3P 强制内核覆盖 [PR #796](https://github.com/vllm-project/vllm-xpu-kernels/pull/796)

</details>

### inferzero

- **inferzero 修复精确模式并加速专家加载**：inferzero 2026.12.23.02 修复了 B 系列和 Alchemist 上的精确模式精度问题，并加速了专家在 RAM 中的生成。 [2026.12.23.02](https://github.com/rizagp/inferzero/releases/tag/2026.12.23.02)

  > **影响：** inferzero 用户可获得精度修复和性能提升。

### TensorFold

<details class="news-minor">
<summary>1 项小改动</summary>

- TensorFold 1.4.9 拆分 Myelin/Hive 代码：TensorFold 1.4.9 拆分代码并优化性能 [v1.4.9](https://github.com/ashhart/TensorFold/releases/tag/v1.4.9)

</details>

### RustedVINO

<details class="news-minor">
<summary>1 项小改动</summary>

- RustedVINO 0.9.3 基于 OpenVINO 2026.5：RustedVINO 0.9.3 升级 OpenVINO [v0.9.3](https://github.com/Jermalk/rustedvino-oe/releases/tag/v0.9.3)

</details>

### Triton XPU 后端

<details class="news-minor">
<summary>3 项小改动</summary>

- Triton 后端按元素类型保护 sigmoid 降级：Triton 后端保护 sigmoid 降级 [commit 332ec1d](https://github.com/intel/intel-xpu-backend-for-triton/commit/332ec1da8656d235733ea18781a38ce019cdfd54)
- Triton 模块属性测试增加能力检查：Triton 测试增加能力检查 [commit 6a081c9](https://github.com/intel/intel-xpu-backend-for-triton/commit/6a081c943fc367d4bd1f0575c658dc632c832d40)
- SPIR-V 探测磁盘缓存按 IGC 驱动键控：SPIR-V 缓存键控修复 [commit 828ac0c](https://github.com/intel/intel-xpu-backend-for-triton/commit/828ac0c38c987eb45fa97fc41629f25ef72e5e19)

</details>

### torch-xpu-ops

<details class="news-minor">
<summary>2 项小改动</summary>

- torch-xpu-ops 引入设计文档：torch-xpu-ops 新增设计文档 [PR #6830](https://github.com/intel/torch-xpu-ops/pull/6830)
- torch-xpu-ops 机器人验证审查结论：torch-xpu-ops 机器人验证审查 [PR #6812](https://github.com/intel/torch-xpu-ops/pull/6812)

</details>

## 驱动、内核与图形栈

### Windows 驱动

<details class="news-minor">
<summary>1 项小改动</summary>

- Nova Lake-P Xe3P 图形获 FP8 支持：Nova Lake-P Xe3P 获 FP8 支持 [TechPowerUp](https://www.techpowerup.com/356070/intels-nova-lake-p-xe3p-graphics-gain-fp8-support-in-mesa-drivers)

</details>

## 社区反馈

### 开源新项目雷达

<details class="news-minor">
<summary>3 项小改动</summary>

- B-Line：面向 Intel Arc 的高吞吐推理：新项目：Intel Arc 高吞吐推理 [nxtlvlyt/b-line](https://github.com/nxtlvlyt/b-line)
- DLSS 5 NR 在 Intel Arc 上运行：新项目：Intel Arc 运行 DLSS 5 NR [Uzbekunknown/dlss-nr-on-intel](https://github.com/Uzbekunknown/dlss-nr-on-intel)
- WTLIntelGfx：macOS 上的 Intel Xe 加速：新项目：macOS 上的 Intel Xe 加速 [watchthelight-labs/WTLIntelGfx](https://github.com/watchthelight-labs/WTLIntelGfx)

</details>
