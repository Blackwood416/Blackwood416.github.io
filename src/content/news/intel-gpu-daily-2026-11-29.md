---
title: "Intel GPU 技术生态日报 (2026-11-29)"
description: "Xe-Forge 修正基准验证计时器开销，提升短内核测量准确性；Xe-Forge 主机计时器改为轮转预拷贝，减少每次调用刷新开销"
pubDate: "2026-11-29T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **Xe-Forge 修正基准验证计时器开销，提升短内核测量准确性** [详情 →](#intellabsxe-forge)
- <span class="news-badge news-badge--merged">Merged</span> **Xe-Forge 主机计时器改为轮转预拷贝，减少每次调用刷新开销** [详情 →](#intellabsxe-forge)

## 编译器与加速库

### IntelLabs/Xe-Forge

- **基准验证计入计时器开销，修复计时下限**：该提交改进了 Xe-Forge 的基准验证逻辑，通过考虑基准测试计时器的开销（尤其是短运行内核）来修正计时下限，避免因计时器开销导致测量偏差。属于对基准测试方法的修正。 [commit 6a1e56b](https://github.com/IntelLabs/X-Forge/commit/6a1e56b23b7e4240a52c89452476f7c3d04a11ce)

  > **影响：** 使用 Xe-Forge 进行短内核基准测试的用户将获得更准确的验证结果。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 主机计时器轮转预拷贝，替代每次刷新：主机计时器改为轮转预拷贝，降低调用开销 [commit f05c99d](https://github.com/IntelLabs/X-Forge/commit/f05c99d852caf86475d864f3f94f579b9be4cbfc)

</details>
