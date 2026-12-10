---
title: "Intel GPU 技术生态日报 (2026-12-10)"
description: "XE2 flash_attn bf16 sink 非因果性能回归已修复；IGC 2.44.5 修复 dpas 后 ARF 访问挂起问题"
pubDate: "2026-12-10T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **XE2 flash_attn bf16 sink 非因果性能回归已修复** [详情 →](#vllm-xpu-kernels)
- <span class="news-badge news-badge--released">Released</span> **IGC 2.44.5 修复 dpas 后 ARF 访问挂起问题** [详情 →](#igc-图形编译器)

## 主流框架与上游集成

### vLLM XPU

- **修复 float32 下 ViT 注意力后端选择**：修复了 float32 下显式 ViT 注意力后端未被尊重的问题，导致 Intel CI 上测试失败。 [PR #73004](https://github.com/vllm-project/vllm/pull/73004)

  > **影响：** 修复 float32 多模态模型测试失败。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 将 torch.cuda.Event shim 改为类：将 torch.cuda.Event shim 改为类 [PR #72604](https://github.com/vllm-project/vllm/pull/72604)
- Recipes 工具支持 Intel Arc Pro B70：Recipes 工具支持 Intel Arc Pro B70 [PR #69091](https://github.com/vllm-project/vllm/pull/69091)

</details>

### llama.cpp SYCL

- **修复 convert_unary_nc 大 ne01 范围溢出**：convert_unary_nc_sycl 仅根据维度 0 的块数调整工作组大小，导致完整发射范围超过 INT_MAX 时抛出范围错误。修复为考虑所有维度。 [PR #33696](https://github.com/ggml-org/llama.cpp/pull/33696)

  > **影响：** 修复大 ne01 时的范围溢出错误。

- **拒绝不支持的 GQA 比率 flash attention**：拒绝 DKQ=576, DV=512 且 gqa_ratio 不是 4 的倍数的 FLASH_ATTN_EXT 情况，修复 MLA nr2=2 和 nr2=3 测试中的 SIGABRT。 [PR #33323](https://github.com/ggml-org/llama.cpp/pull/33323)

  > **影响：** 避免不支持的 GQA 比率导致崩溃。

- **支持 SCALE 非连续 src0**：SYCL 后端拒绝非连续的 src0 的 GGML_OP_SCALE，导致 strided 视图的 scale 回退到 CPU。在 Inkling 2 上每层出现两次，96 个 CPU SCALE 操作拖慢性能。修复为支持非连续 src0。 [PR #32784](https://github.com/ggml-org/llama.cpp/pull/32784)

  > **影响：** Inkling 2 上 MoE 门控路径性能提升。

## 编译器与加速库

### vllm-xpu-kernels

- **修复 XE2 flash_attn bf16 sink 非因果性能回归**：修复了 XE2 (BMG) 上 flash_attn_varlen_func chunk-prefill 内核在 bf16 + sink + 非因果 + 非分页场景下约 12% 的吞吐量回归。根因是 #747 为 XE2 chunk 内核添加了 bidir_range/bidir_clamp 导致性能下降。 [PR #764](https://github.com/vllm-project/vllm-xpu-kernels/pull/764)

  > **影响：** 使用 XE2 且启用 sink 非因果注意力的 vLLM 用户将恢复吞吐量。

- **支持 XPU 权重缓存的导出 VMM 内存**：vLLM 的 vmm_ipc 权重缓存通过可导出 VMM 分配在进程间共享权重。SYCL VMM 扩展无法导出物理内存，因此添加 Level Zero 路径：vmm_create(exportable=True) 使用 d 创建物理内存。 [PR #760](https://github.com/vllm-project/vllm-xpu-kernels/pull/760)

  > **影响：** 支持 XPU 上的多进程权重共享。

### torch-xpu-ops

- **修复 bicubic 插值 FP32 精度丢失**：垂直插值阶段将 FP32 水平累加器系数窄化为输入标量类型，导致 FP16 bicubic 上采样在单个样本处返回错误结果。修复为保持系数在 accscalar_t 中。 [PR #6573](https://github.com/intel/torch-xpu-ops/pull/6573)

  > **影响：** 使用 FP16 bicubic 上采样的 PyTorch XPU 用户将获得正确结果。

- **为 XPU batch_norm_gather_stats 添加形状检查**：XPU 的 batch_norm_gather_stats 和 batch_norm_gather_stats_with_counts 未验证输入，无效形状可能导致越界设备访问和设备丢失。移植了输入检查并报错。 [PR #6445](https://github.com/intel/torch-xpu-ops/pull/6445)

  > **影响：** 避免无效形状导致的设备丢失，提升稳定性。

- **SYCLTLA 启用 FA2 varlen 反向传播**：为 FA2 的 varlen 变体启用反向传播，每个序列通过 cu_seqlens 定位，每个内核条目使用自己的长度，并为 dqaccum/pb 暂存缓冲区预留额外行。 [PR #6340](https://github.com/intel/torch-xpu-ops/pull/6340)

  > **影响：** 支持 varlen 注意力反向传播，扩展功能。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 同步测试文件与上游泛化更改：同步测试文件与上游泛化更改 [PR #6515](https://github.com/intel/torch-xpu-ops/pull/6515)
- 折叠 issue-triage 和 fix-* 阶段：折叠 issue-triage 和 fix-* 阶段 [PR #6582](https://github.com/intel/torch-xpu-ops/pull/6582)

</details>

### OpenVINO

<details class="news-minor">
<summary>2 项小改动</summary>

- OpenVINO GenAI 2026.5.1.0 发布：OpenVINO GenAI 2026.5.1.0 发布 [2026.5.1.0](https://github.com/openvinotoolkit/openvino.genai/releases/tag/2026.5.1.0)
- OpenVINO 2026.5.1 发布：OpenVINO 2026.5.1 发布 [2026.5.1](https://github.com/openvinotoolkit/openvino/releases/tag/2026.5.1)

</details>

### XeStrata

- **XeStrata 0.2.23-3 发布**：XeStrata 是一个开源项目，针对 Intel Arc B 系列、Lunar Lake 和 Panther Lake 在 Linux 上的 IGC 2.27-2.30 误编译问题，自动关闭受影响的优化，代价是短解码性能最多下降 10%。 [xe0.2.23-3](https://github.com/MistVVK/XeStrata/releases/tag/xe0.2.23-3)

  > **影响：** 受 IGC 误编译影响的用户可使用 XeStrata 规避。

### Optimum-Intel

<details class="news-minor">
<summary>1 项小改动</summary>

- optimum-intel v2.4.0 发布：optimum-intel v2.4.0 发布 [v2.4.0](https://github.com/huggingface/optimum-intel/releases/tag/v2.4.0)

</details>

### Triton XPU 后端

<details class="news-minor">
<summary>3 项小改动</summary>

- 将 Intel knobs 移出核心 knobs.py：将 Intel knobs 移出核心 knobs.py [commit 0356033](https://github.com/intel/intel-xpu-backend-for-triton/commit/03560330a4b57659c6b282d938526280ce7ba350)
- 共享 2D block load v_blocks 限制：共享 2D block load v_blocks 限制 [commit e45bdeb](https://github.com/intel/intel-xpu-backend-for-triton/commit/e45bdeb68ede3eee7fe7f4c514fb88796c9b8b6a)
- 使用上游四参数 load_binary 调用：使用上游四参数 load_binary 调用 [commit eda251a](https://github.com/intel/intel-xpu-backend-for-triton/commit/eda251a92fdbbf3cb1f8c9038b5f15c53f0cbd73)

</details>

## 驱动、内核与图形栈

### IGC 图形编译器

- **IGC 2.44.5 修复 dpas 后 ARF 访问挂起**：修复了跨块时跳过 live-in dpas 导致舍入模式切换后 GPU 挂起的问题。现在收集所有 live-in dpas 以确保 ARF 访问等待在执行的 dpas。 [v2.44.5](https://github.com/intel/intel-graphics-compiler/releases/tag/v2.44.5)

  > **影响：** 使用 IGC 编译的 GPU 代码在特定分支场景下避免挂起。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- IGC 2.44.4 支持 uniformsplat 内在函数：IGC 2.44.4 支持 uniformsplat 内在函数 [v2.44.4](https://github.com/intel/intel-graphics-compiler/releases/tag/v2.44.4)

</details>
