---
title: "Intel GPU 技术生态日报 (2026-12-09)"
description: "vLLM 更新至 vllm-xpu-kernels 0.1.18，新增 Qwen4 XPU 支持；Triton 修复 2D 块加载越界与 NVFP4 性能问题"
pubDate: "2026-12-09T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **vLLM 更新至 vllm-xpu-kernels 0.1.18，新增 Qwen4 XPU 支持** [详情 →](#triton-xpu-后端)
- <span class="news-badge news-badge--merged">Merged</span> **Triton 修复 2D 块加载越界与 NVFP4 性能问题** [详情 →](#triton-xpu-后端)

## 编译器与加速库

### Triton XPU 后端

- **vLLM 更新 XPU 内核并新增 Qwen4 支持**：vLLM 将 vllm-xpu-kernels 固定版本更新至 0.1.18，以引入 Qwen4 的 XPU 支持，包括 NVFP4 KV cache、BLOCK_N 8 QSA 启动配置、pinned PLE 和 bf16 KV 修复。同时为新的 SYCL Qwen decode 测试创建 xfail 文件，该测试与 Triton 无关且不支持当前 CI 配置。 [commit 566577a](https://github.com/intel/intel-xpu-backend-for-triton/commit/566577a12cbb5c91978a90c911cc80ec4b2a0ce1) · [PR #71939](https://github.com/vllm-project/vllm/pull/71939)

  > **影响：** 使用 vLLM 的 XPU 用户可获得 Qwen4 模型支持及性能修复；CI 中相关测试被标记为预期失败。

- **限制 2D 块加载大小防止越界**：getBlockIOLoadTileSize 未按元素大小限制 vBlocks，导致 2D 块加载可能超出 GRF 边界。现在将 vBlocks 限制为每行 64 字节、最大 4，且对于小于 GRF 的 tile 限制为 1。 [commit 50c2254](https://github.com/intel/intel-xpu-backend-for-triton/commit/50c2254af4b277c3a70eb623f950c18e2cfee664)

  > **影响：** 修复潜在的越界访问，影响使用 2D 块加载的 Triton 内核。

- **加宽指针加载以匹配描述符加载**：在 B580 上，NVFP4 MoE 内核通过张量描述符加载权重时性能慢 1.6-1.7 倍。原因是合并共享向量宽度时未考虑指针加载的宽度，导致加载不匹配。通过加宽指针加载以匹配描述符加载，提升性能。 [commit 1719f58](https://github.com/intel/intel-xpu-backend-for-triton/commit/1719f588e2eae4c664afbb4060a26b0c57141f4b)

  > **影响：** 提升 B580 上 NVFP4 MoE 内核性能。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 基准测试构建条件检查 ocloc 支持：基准测试构建增加 ocloc 检查 [commit 71eb9a0](https://github.com/intel/intel-xpu-backend-for-triton/commit/71eb9a0ecbcc47bb11c5f3cd594098fa195d1e41)
- 修复循环重写时的布局转换移除：修复循环重写布局转换问题 [commit d1f8e35](https://github.com/intel/intel-xpu-backend-for-triton/commit/d1f8e35e9be46041728a4be8af3a58f31a051f88)

</details>

### torch-xpu-ops

- **修复 Windows XPU 复数指数特殊值**：修复 Windows 上 XPU 复数指数函数在无穷虚部欠流时返回零而非 NaN 的问题。根因是 MSVC 编译器行为，改用 SYCL 实验性复数指数函数规避，并添加回归测试。 [PR #6470](https://github.com/intel/torch-xpu-ops/pull/6470)

  > **影响：** Windows 上使用 torch-xpu-ops 的用户获得正确的复数指数结果。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- torch-xpu-ops 测试文件与上游同步：测试文件同步上游，覆盖增加 [PR #6516](https://github.com/intel/torch-xpu-ops/pull/6516) · [PR #6507](https://github.com/intel/torch-xpu-ops/pull/6507)
- 迁移 JaggedDense 算子到 SYCL 自由函数：迁移算子到 SYCL 自由函数 [PR #6381](https://github.com/intel/torch-xpu-ops/pull/6381)

</details>

### SYCL 编译器

<details class="news-minor">
<summary>1 项小改动</summary>

- oneAPI DPC++ 编译器发布 v7.2.1：发布 DPC++ 编译器 v7.2.1 [v7.2.1](https://github.com/intel/llvm/releases/tag/v7.2.1)

</details>

### IntelLabs/Xe-Forge

<details class="news-minor">
<summary>1 项小改动</summary>

- Xe-Forge 比较逻辑改进：改进 Xe-Forge 比较逻辑 [commit 431d968](https://github.com/IntelLabs/X-Forge/commit/431d9680b091fbfd08292974e81738fb5f497dd2)

</details>

## 驱动、内核与图形栈

### Windows 驱动

- **Intel 发布新版 Windows 图形驱动**：Intel 发布 11-14 代酷睿的通用图形驱动 32.0.101.7095 和 Arc 系列 Beta 驱动 32.0.101.9261，后者支持 Arc A/B 系列及 Core Ultra 集成显卡。 [Guru3D](https://www.guru3d.com/download/intel-hd-graphics-driver-download-4590/) · [Guru3D](https://www.guru3d.com/download/intel-arc-graphics-driver-download-version-30-101-1325/)

  > **影响：** Windows 用户可更新驱动以获取新特性与修复。

### Level Zero

<details class="news-minor">
<summary>1 项小改动</summary>

- Level Zero Loader 发布 v1.37.0：发布 Level Zero Loader v1.37.0 [v1.37.0](https://github.com/oneapi-src/level-zero/releases/tag/v1.37.0)

</details>
