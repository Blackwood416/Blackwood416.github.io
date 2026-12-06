---
title: "Intel GPU 技术生态日报 (2026-12-06)"
description: "Triton Intel 后端修复 INT8 FMA 点积错失 dp4a 降级的问题；XeStrata 发布新版本，规避 IGC 2.27-2.30 的 GPU 代码误编译"
pubDate: "2026-12-06T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **Triton Intel 后端修复 INT8 FMA 点积错失 dp4a 降级的问题** [详情 →](#triton-xpu-后端)
- <span class="news-badge news-badge--released">Released</span> **XeStrata 发布新版本，规避 IGC 2.27-2.30 的 GPU 代码误编译** [详情 →](#xestrata)

## 主流框架与上游集成

### vLLM XPU

- **vLLM XPU 启用 Qwen4 MoE**：在 vLLM 中为 Intel XPU 启用 Qwen4 MoE，添加了从 NVIDIA 后端改编的 XPU 实现，复用现有 XPU 内核，并添加 QSA 选择和虚拟推理回归测试。 [PR #71866](https://github.com/vllm-project/vllm/pull/71866)

  > **影响：** 使用 vLLM 在 Intel XPU 上运行 Qwen4 MoE 模型的用户将获得支持。

### Strata

<details class="news-minor">
<summary>2 项小改动</summary>

- qwen4_intake 增加几何检查、预分词器和 UD-Q4_K_XL 夹具：qwen4_intake 增加几何检查和预分词器 [PR #7784](https://github.com/Niko1221/Strata/pull/7784)
- mtp_rt.py 从张量获取草稿层尺寸：mtp_rt.py 从张量获取草稿层尺寸 [PR #7779](https://github.com/Niko1221/Strata/pull/7779)

</details>

## 编译器与加速库

### Triton XPU 后端

- **修复 INT8 FMA 点积错失 dp4a 降级**：在 main 分支上，Triton 内核中的 INT8 FMA 点积因 i8 扩展位于 local_alloc/local_load 往返之后而未能应用 LTS dp4a 降级。此改动通过穿透 local_alloc/local_load 查找扩展模式，使 dp4a 降级能够正确触发。 [commit 5e77832](https://github.com/intel/intel-xpu-backend-for-triton/commit/5e778329f7a5fbee91000d1655f9c4c66dcdd11f)

  > **影响：** 使用 Triton 编写 INT8 点积的开发者将获得更好的性能，无需修改代码。

- **TRITON_INTEL_FAST_MATH 不再包含 ninf**：TRITON_INTEL_FAST_MATH 环境变量（当 Intel 变量未设置时由 TORCHINDUCTOR_USE_FAST_MATH 启用）会给所有浮点指令加上 LLVM 的 fast 标志，其中包括 ninf 假设，这可能导致数值问题。此改动将 ninf 从 fast-math 标志中排除，以保持 IEEE 语义。 [commit b1e9a9a](https://github.com/intel/intel-xpu-backend-for-triton/commit/b1e9a9a5bed0fc616e862cd09edc59e2d6e349c9)

  > **影响：** 使用 TRITON_INTEL_FAST_MATH 或 TORCHINDUCTOR_USE_FAST_MATH 的用户将获得更符合 IEEE 的数值结果，但可能损失少量性能。

### XeStrata

- **XeStrata 发布新版本规避 IGC 误编译**：XeStrata 发布 xe0.2.23-2 版本，针对 Intel Arc B 系列、Lunar Lake 和 Panther Lake 在 Linux 上 IGC 2.27-2.30 的误编译问题，自动关闭受影响优化，代价是解码性能最多下降 10%。 [xe0.2.23-2](https://github.com/MistVVK/XeStrata/releases/tag/xe0.2.23-2)

  > **影响：** 使用受影响 GPU 和 IGC 版本的 XeStrata 用户应更新到该版本以避免错误结果。

- **减少共享解码内核的寄存器溢出和私有拷贝**：在 DeltaNet、HyperConnection、QSA/GQA 解码注意力的共享内核中，移除了不必要的子组固定和大型结构体的线程私有拷贝，从而减少寄存器溢出。具体包括从 gdn_step_split 和 gdn_state_commit 中移除 reqd_sub_group_size，并针对 B70 的最大 10 个子组进行优化。 [commit 2975155](https://github.com/MistVVK/XeStrata/commit/297515538bdce4fe611f66db267168a0daeb3e73)

  > **影响：** 使用这些共享内核的 XeStrata 用户将获得更好的解码性能。

- **新增 XMX FP16 DPAS 的块状 DeltaNet 扫描**：为 Intel Arc GPU 新增基于 XMX FP16 DPAS 的 CK=32 ESIMD 路径，作为共享预填充组件，并自动用于所有 DeltaNet 模型。此前通用 CK=16 块状扫描因比逐 token 内核慢而被禁用。 [commit 14e6e89](https://github.com/MistVVK/XeStrata/commit/14e6e8954d0ba1bc24191807c04106114f292d00)

  > **影响：** DeltaNet 模型在 Intel Arc GPU 上的预填充性能将得到提升。

- **全常驻 MoE 预填充新增无主机同步的 FP16 grouped 快速路径**：为全专家常驻且选择 FP16 路径的预填充，新增设备端 grouped 路径，避免每层的主机同步、分组、专家级反量化和 GEMM。该路径在 generate 和 plain_generate 两个引擎中共享。 [commit b5c8840](https://github.com/MistVVK/XeStrata/commit/b5c884085349b671a767a44821ef32277dd385d9)

  > **影响：** 使用全常驻 MoE 和 FP16 的 XeStrata 用户将获得更低的预填充延迟。

- **FP16 专家反量化批处理化并向量化 Q4_K/Q5_K**：为预填充的 FP16 MoE 路径减少专家级内核启动开销和细粒度加载/存储，新增 dq_q4_k 的 32 位加载、dq_q5_k 的 32 通道 64 位无冲突存储，以及通过设备端指针表一次启动反量化 G 个专家的 iq_dequant_experts 内核。 [commit 1836a55](https://github.com/MistVVK/XeStrata/commit/1836a552789f727619fed24168eaf00edea14d2e)

  > **影响：** 使用 FP16 MoE 预填充的 XeStrata 用户将获得更快的反量化速度。

- **优化 LoRA 和 Cross-Pass Mixer 的 BF16+XMX 解码路径**：针对 loop_ops 中的 LoRA 和 Cross-Pass Mixer，优化了 BF16+XMX 和高占用率解码路径。具体包括为 FP32 loop_lora_proj_b_add 引入 NT 模板展开和 16 通道子组/行的无冲突读取以消除寄存器溢出，以及为 prefill 引入无冲突写入的 6 通道优化。 [commit e7f1186](https://github.com/MistVVK/XeStrata/commit/e7f1186ad811afec8195e9bc9167ee1663150fc3)

  > **影响：** 使用 LoRA 或 Cross-Pass Mixer 的 XeStrata 用户将获得更好的解码和预填充性能。

### torch-xpu-ops

- **向量化 strided unary 和 CPU-scalar 元素操作的输出存储**：在 torch-xpu-ops 中，对 strided unary 和 CPU-scalar 操作向量化输出存储。内核按原始步长读取输入，并按 TensorIterator 顺序写入打包的输出向量，减少标量内存事务和索引计算。 [PR #6094](https://github.com/intel/torch-xpu-ops/pull/6094)

  > **影响：** 使用这些操作的 PyTorch XPU 用户将获得更好的性能。

- **为沿最后一维的 stack 新增交错内核**：在 torch-xpu-ops 中，扩展了输出驱动的 cat 实现，为 torch.stack 沿最后一维新增专门的交错内核 CatInterleaveFunctor，结合向量化加载和存储。 [PR #5985](https://github.com/intel/torch-xpu-ops/pull/5985)

  > **影响：** 使用 torch.stack 沿最后一维的 PyTorch XPU 用户将获得更好的性能。

## 社区反馈

### IGCIT 问题追踪

- **Vulkan Video AV1 解码在首帧崩溃**：报告者称在 13 代 UHD 显卡上使用 FFmpeg 通过 Vulkan Video 解码 AV1 时，在默认选项下首帧崩溃于 igvkMedia64.dll。报告者已使用最新驱动，但问题仍存在。 [#1652](https://github.com/IGCIT/Intel-GPU-Community-Issue-Tracker-IGCIT/issues/1652)

  > **影响：** 受影响的用户可尝试更改解码选项或等待驱动更新。
