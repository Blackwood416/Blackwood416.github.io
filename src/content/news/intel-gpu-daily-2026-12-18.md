---
title: "Intel GPU 技术生态日报 (2026-12-18)"
description: "vLLM 修复 XPU 流水线并行挂起问题；torch-xpu-ops 修复 softmax 回归并回退测试"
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

- <span class="news-badge news-badge--merged">Merged</span> **vLLM 修复 XPU 流水线并行挂起问题** [详情 →](#vllm-xpu)
- <span class="news-badge news-badge--merged">Merged</span> **torch-xpu-ops 修复 softmax 回归并回退测试** [详情 →](#torch-xpu-ops)

## 主流框架与上游集成

### vLLM XPU

- **修复 XPU 流水线并行挂起**：XCCL 的 send 会阻塞主机直到对端发布 recv，延迟 recv 导致死锁。在 XPU 上立即发布 recv 以解决挂起。 [PR #75165](https://github.com/vllm-project/vllm/pull/75165)

  > **影响：** 使用流水线并行（PP）的 vLLM XPU 用户受益，避免 warmup 阶段挂起。

- **XPU MXFP8 线性内核支持预量化激活**：XPUMxFp8LinearKernel 缺少 QuantizedActivation 支持，导致调用者无法传入预量化的 MXFP8 激活。添加该支持以对齐其他后端。 [PR #75209](https://github.com/vllm-project/vllm/pull/75209)

  > **影响：** 使用预量化激活的 vLLM XPU 模型现在可以正常工作。

- **vLLM XPU 接受 FLEX_ATTENTION 后端**：XPUPlatform 在显式请求 FLEX_ATTENTION 时抛出错误，但 FlexAttention 后端实际可在 XPU 上运行。修改以接受该后端。 [PR #69044](https://github.com/vllm-project/vllm/pull/69044)

  > **影响：** vLLM XPU 用户现在可以显式指定 FLEX_ATTENTION 后端。

- **vLLM XPU 启用 HiSparse**：HiSparse 稀疏 MLA KV 卸载功能目前仅支持 CUDA，通过添加 XPU 后端类使其在 XPU 上可用。 [PR #68941](https://github.com/vllm-project/vllm/pull/68941)

  > **影响：** XPU 用户可以使用 HiSparse 进行稀疏 KV 卸载。

- **XPU W8A8 内核暴露 per-token FP8 输入量化键**：XPUW8A8Fp8LinearKernel 自行量化输入且不报告 input_quant_key，导致模型无法传入已由融合算子量化的激活。暴露该键以支持预量化。 [PR #70189](https://github.com/vllm-project/vllm/pull/70189)

  > **影响：** 使用融合量化算子的 vLLM XPU 模型可以避免重复量化。

## 编译器与加速库

### torch-xpu-ops

- **回退 softmax 半精度转换顺序修复**：之前的修复引入了回归，导致测试失败。回退该修复，并重新应用测试调整，将 float16 从 XPU 的 softmax 测试中排除。 [PR #6733](https://github.com/intel/torch-xpu-ops/pull/6733)

  > **影响：** XPU 上 softmax 的 float16 行为可能恢复为有问题的状态，但测试已调整以避免失败。

- **添加 XPU 舍入类型转换内核**：为 aten._to_dtype_rounded 操作实现 XPU 内核，支持 Tensor.to 的 round 参数。 [PR #6701](https://github.com/intel/torch-xpu-ops/pull/6701)

  > **影响：** XPU 用户可以使用舍入类型转换功能。

- **XCCL 异步集合通信记录流**：当调用者丢弃 Work 句柄而不调用 wait() 时，WorkXCCL 中的张量被立即释放，导致问题。记录 XCCL 流与缓存分配器，确保内存安全。 [PR #6676](https://github.com/intel/torch-xpu-ops/pull/6676)

  > **影响：** 修复异步 XCCL 集合通信中的潜在内存释放问题。

- **修复 XPU frexp 丢失 -0.0 符号**：torch.frexp(-0.0) 在 XPU 上返回 +0.0，而 CPU/CUDA 返回 -0.0。原因是 IGC 的 frexp 内建函数对零返回字面 +0.0。 [PR #6655](https://github.com/intel/torch-xpu-ops/pull/6655)

  > **影响：** 修复 XPU 上 frexp 对 -0.0 的符号处理，与 CPU/CUDA 一致。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 同步测试文件与上游泛化更改：同步测试文件到上游 [PR #6691](https://github.com/intel/torch-xpu-ops/pull/6691)

</details>

### Triton XPU 后端

- **改进矩阵步长对齐检查**：根据 GPU 架构调整张量描述符步长和 2D 块 I/O 对齐检查，CRI 支持 4 字节间距对齐。 [commit 2c19f06](https://github.com/intel/intel-xpu-backend-for-triton/commit/2c19f06d17999625c2518099824d39103c667a8b)

  > **影响：** 影响 Triton 编译器在 Intel GPU 上的代码生成，可能修复某些对齐错误。

- **保护打包 2D 块加载对齐**：打包的 2D 块消息以指令元素表示 X，未对齐的逻辑 X 除以打包因子会丢失余数，导致访问错误元素。添加保护检查。 [commit 491b425](https://github.com/intel/intel-xpu-backend-for-triton/commit/491b425d511ad88981cb8b08253be500b4b7acb3)

  > **影响：** 避免 Triton 编译器在 Intel GPU 上生成错误的打包 2D 块加载。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 为 storeDShared 添加 mayBeRedundant 参数：storeDShared 接口同步上游参数 [commit 7252d4a](https://github.com/intel/intel-xpu-backend-for-triton/commit/7252d4aa7824ddf24560e854f4a4b15580c3a28d)

</details>

### vllm-xpu-kernels

<details class="news-minor">
<summary>1 项小改动</summary>

- vllm-xpu-kernels 切换到 PyTorch 发布通道：构建依赖切换到 PyTorch 发布通道 [PR #788](https://github.com/vllm-project/vllm-xpu-kernels/pull/788)

</details>

## 驱动、内核与图形栈

### Linux 图形栈

- **Xe3 图形性能提升 12.6%**：Phoronix 报道，一行代码改动为 Intel Xe3 图形带来高达 12.6% 的性能提升，影响 Panther Lake、Wildcat Lake 及未来 Xe3P 硬件。 [Phoronix](https://www.phoronix.com/news/Intel-Xe3-Subgroup-32)

  > **影响：** Linux 游戏玩家使用 Xe3 显卡可能获得性能提升。

- **Linux 7.5 预览包含 Intel GPU D 系列默认**：Linux 7.5 将包含多项新特性，包括 Intel GPU D 系列默认启用。 [Phoronix](https://www.phoronix.com/news/Linux-7.5-Feature-Preview)

  > **影响：** Linux 用户可能获得更好的 Intel GPU 支持。

### Windows 驱动

- **Intel 发布 Arc 显卡驱动 101.9263 Beta**：Intel 发布 Beta 功能驱动 101.9263，无游戏优化，面向开发者。 [TechPowerUp](https://www.techpowerup.com/355882/intel-releases-arc-gpu-graphics-drivers-101-9263-beta)

  > **影响：** Arc 显卡用户可更新驱动以获取新功能。
