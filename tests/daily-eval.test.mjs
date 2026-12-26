import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
	matchNewsThreads,
	scoreItemImportance,
	filterAndRankItems,
	buildDailyPrompts,
	parseDailyJsonOutput,
	validateDailyJson,
	renderDailyMarkdown,
	normalizeStatusBadge,
	ALLOWED_STATUS_BADGES,
	sanitizeDailyMarkdown,
	validateDailyMarkdown,
	isIntelGpuRelated,
	renderQuietDayMarkdown,
	classifySource,
	extractDriverVersionKey,
	isValuableNewRepo,
	selectAtomReleaseEntries,
	isIntelBackendRelevant,
	extractIntelReleaseSummary,
	decodeHtmlEntities,
} from '../scripts/daily-lib.mjs';

const fixturePath = path.resolve('tests/fixtures/news-replay-sample.json');
const fixture = JSON.parse(fs.readFileSync(fixturePath, 'utf-8'));

describe('daily-lib v2.1 evaluation and replay tests', () => {
	it('correctly scores items and aggressively filters nightly snapshots and reddit noise (v2.1)', () => {
		const { threads, sampleItems } = fixture;

		const noiseNightly = sampleItems.find(i => i.id === 'item-noise-nightly');
		const noiseReddit = sampleItems.find(i => i.id === 'item-noise-reddit-steam-machine');
		const noiseCi = sampleItems.find(i => i.id === 'item-noise-ci');
		const coreDriver = sampleItems.find(i => i.id === 'item-core-driver');

		// 常规快照与水帖基础分归零后被扣为负分
		expect(scoreItemImportance(noiseNightly)).toBeLessThanOrEqual(0);
		expect(scoreItemImportance(noiseReddit)).toBeLessThanOrEqual(0);
		expect(scoreItemImportance(noiseCi)).toBeLessThanOrEqual(0);
		expect(scoreItemImportance(coreDriver)).toBeGreaterThanOrEqual(20);

		// 提高到 15 分准入门槛
		const ranked = filterAndRankItems(sampleItems, threads, 15);
		const rankedIds = ranked.map(i => i.id);

		expect(rankedIds).toContain('item-core-driver');
		expect(rankedIds).toContain('item-thread-match');
		expect(rankedIds).not.toContain('item-noise-nightly');
		expect(rankedIds).not.toContain('item-noise-reddit-steam-machine');
		expect(rankedIds).not.toContain('item-noise-ci');
	});

	it('eliminates single-keyword false positives via compound thread matching (v2.1)', () => {
		const { threads, sampleItems } = fixture;
		const threadItem = sampleItems.find(i => i.id === 'item-thread-match');
		const unrelatedB580 = sampleItems.find(i => i.id === 'item-b580-unrelated');

		// 命中 B580 且包含黑屏/冻结特征
		const matchedPositive = matchNewsThreads(threadItem, threads);
		expect(matchedPositive.length).toBe(1);
		expect(matchedPositive[0].id).toBe('b580-cold-boot-screen-freeze');

		// 仅出现 B580 关键词，但属于光追基准实测，无冷启动/冻结特征 -> 绝不误匹配！
		const matchedNegative = matchNewsThreads(unrelatedB580, threads);
		expect(matchedNegative).toHaveLength(0);
	});

	it('normalizes arbitrary LLM status badges into strict whitelist (v2.1)', () => {
		expect(ALLOWED_STATUS_BADGES).toEqual(['Merged', 'Released', 'Workaround', 'Issue', 'Testing']);

		// 合法白名单直接保留
		expect(normalizeStatusBadge('Merged')).toBe('Merged');
		expect(normalizeStatusBadge('Released')).toBe('Released');
		expect(normalizeStatusBadge('Issue')).toBe('Issue');

		// 非法 LLM 自造词被程序强行规范化
		expect(normalizeStatusBadge('Community')).toBe('Issue');
		expect(normalizeStatusBadge('True upstream fix')).toBe('Merged');
		expect(normalizeStatusBadge('benchmark test')).toBe('Testing');
		expect(normalizeStatusBadge('fallback patch')).toBe('Workaround');
	});

	it('robustly parses and validates structured JSON output from LLM (v2.1)', () => {
		const rawWithCodeBlock = `\`\`\`json
{
  "overview": [
    { "status": "Merged", "title": "Triton XPU 补丁", "summary": "修复布局转换" }
  ],
  "items": [
    {
      "section": "downstream",
      "module": "Triton XPU",
      "title": "布局锚定修复",
      "sourceUrl": "https://github.com/...",
      "sourceLabel": "PR #8112",
      "changeType": "bugfix",
      "isTrueFix": true,
      "claimOwner": "maintainer",
      "rootCauseConfirmed": true,
      "analysis": "修复 pass 中的错误标记",
      "impact": "保证计算正确性",
      "threadId": null
    }
  ]
}
\`\`\``;

		const parsed = parseDailyJsonOutput(rawWithCodeBlock);
		expect(parsed.overview).toHaveLength(1);
		expect(parsed.items).toHaveLength(1);

		const validation = validateDailyJson(parsed);
		expect(validation.isValid).toBe(true);
	});

	it('programmatically renders Markdown with strict Frontmatter, badges and thread continuation (v2.1)', () => {
		const { threads, sampleJsonOutput } = fixture;
		const rendered = renderDailyMarkdown(sampleJsonOutput, '2026-09-19', threads);

		// 验证 Frontmatter
		expect(rendered).toContain('title: "Intel GPU 技术生态日报 (2026-09-19)"');
		expect(rendered).toContain('tags:');

		// 验证核心速览与受控 Badge (v2.2 胶囊样式)
		expect(rendered).toContain('## 核心速览');
		expect(rendered).toContain('<span class="news-badge news-badge--released">Released</span> **Intel Arc 驱动 101.9030 Beta 发布**：新增多款新游优化，修复 Core Ultra DX12 卡顿');
		expect(rendered).toContain('<span class="news-badge news-badge--issue">Issue</span> **B580 冷启动与黑屏冻结追踪**：社区反馈 4K 60Hz 唤醒异常，官方固件排查中');

		// 验证板块与正文条目排版
		expect(rendered).toContain('## 驱动、内核与图形栈');
		expect(rendered).toContain('### Windows 驱动');
		expect(rendered).toContain('- **Arc 101.9030 Beta 发布**：修复 Dragon\'s Dogma 2 DX12 在 Core Ultra 平台的性能卡顿。 [[TechPowerUp](https://www.techpowerup.com/352834/intel-arc-gpu-graphics-drivers-101-9030-beta-released)]');
		expect(rendered).toContain('> **影响：** 该更新为针对上层特定游戏的驱动热修复，推荐遇到卡顿的用户升级。');

		// 验证程序自动注入的续报行
		expect(rendered).toContain('> 🔗 **续报（关联 2026-09-19 日报）：** 事件跟踪【Arc B580 锁屏唤醒与冷启动冻结问题】新进展（此前阶段：社区多位用户报告 B580 冷启动失败与 4K 60Hz 限制，IGCIT #1560 持续跟进）。');
	});

	it('acts as a pre-flight gate that blocks illegal output before writing to disk (v2.1)', () => {
		// 缺少合法 Badge
		const badBadgeMarkdown = `---
title: "测试日报"
pubDate: "2026-09-19T08:30:00.000Z"
---
## 核心速览
- 没有Badge的核心速览条目
## 驱动、内核与图形栈
- **[驱动] 测试**：内容。
  > **影响：** 测试影响
`;
		const res1 = validateDailyMarkdown(badBadgeMarkdown);
		expect(res1.isValid).toBe(false);
		expect(res1.errors.some(e => e.includes('受控状态 Badge'))).toBe(true);

		// 包含禁用公关套话 -> 拦截
		const forbiddenMarkdown = `---
title: "测试日报"
pubDate: "2026-09-19T08:30:00.000Z"
---
## 核心速览
- **\`[Merged]\`** 这不是普通的更新，而是重磅来袭的升级。
## 驱动、内核与图形栈
- **[驱动] 测试**：内容。
  > **影响：** 测试影响
`;
		const res2 = validateDailyMarkdown(forbiddenMarkdown);
		expect(res2.isValid).toBe(false);
		expect(res2.errors.some(e => e.includes('被禁用的机械公关套话'))).toBe(true);
	});
	it('renders quiet day markdown and folds minor items (v2.2)', () => {
		// 1. 安静简报
		const quietMd = renderQuietDayMarkdown('2026-09-21', 5);
		expect(quietMd).toContain('今日无重要更新');
		expect(quietMd).toContain('过去 28 小时抓取到 5 条候选');

		// 2. 整词匹配过滤
		expect(isIntelGpuRelated('Intel Arc A770 performance')).toBe(true);
		expect(isIntelGpuRelated('Linux slab allocator search architecture')).toBe(false);

		// 3. 次要条目折叠
		const dataWithMinor = {
			overview: [{ status: 'Merged', title: '主要修复' }],
			items: [
				{
					module: '测试模块',
					title: '主要修复',
					analysis: '核心代码逻辑变更',
					impact: '修复内存泄漏',
					changeType: 'bugfix',
					tier: 'major',
					refs: ['r1']
				},
				{
					module: '测试模块',
					title: 'CI 放宽超时',
					analysis: '仅调整测试环境',
					impact: null,
					changeType: 'test_fix',
					tier: 'minor',
					refs: ['r2']
				}
			]
		};
		const renderedMinor = renderDailyMarkdown(dataWithMinor, '2026-09-21', [], [{ ref: 'r1', source: 'vllm' }, { ref: 'r2', source: 'vllm' }]);
		expect(renderedMinor).toContain('<details class="news-minor">');
		expect(renderedMinor).toContain('<summary>其他 1 项小改动</summary>');
		expect(renderedMinor).toContain('- CI 放宽超时');
	});

	it('classifies expanded sources and filters discovery radar repos cleanly', () => {
		// 1. 新增信源分类精度（尤其是子库不与主库混淆）
		expect(classifySource('上游合入: vllm-xpu-kernels')).toEqual({ section: 'downstream', module: 'vllm-xpu-kernels' });
		expect(classifySource('上游合入: vLLM (upstream XPU)')).toEqual({ section: 'upstream', module: 'vLLM XPU' });
		expect(classifySource('上游合入: intel/torch-xpu-ops')).toEqual({ section: 'downstream', module: 'torch-xpu-ops' });
		expect(classifySource('MistVVK/XeStrata (Commit/Patch)')).toEqual({ section: 'downstream', module: 'XeStrata' });
		expect(classifySource('GitHub Release: IntelLabs/Xe-Forge')).toEqual({ section: 'downstream', module: 'IntelLabs/X-Forge' });
		expect(classifySource('GitHub Release: IntelLabs/X-Forge')).toEqual({ section: 'downstream', module: 'IntelLabs/X-Forge' });
		expect(classifySource('orca-zhang/Strata-A770 (Commit/Patch)')).toEqual({ section: 'downstream', module: 'Strata-A770' });
		expect(classifySource('上游合入: Strata (XPU/SYCL)')).toEqual({ section: 'upstream', module: 'Strata' });
		expect(classifySource('GitHub Release: SergiioB/xe-serve')).toEqual({ section: 'downstream', module: 'xe-serve' });
		expect(classifySource('GitHub Release: rizagp/inferzero')).toEqual({ section: 'downstream', module: 'inferzero' });
		expect(classifySource('GitHub Release: ashhart/TensorFold')).toEqual({ section: 'downstream', module: 'TensorFold' });
		expect(classifySource('GitHub Release: marfrit/arcint')).toEqual({ section: 'downstream', module: 'arcint' });
		expect(classifySource('GitHub Release: intel/AI-Playground')).toEqual({ section: 'upstream', module: 'Intel AI Playground' });
		expect(classifySource('GitHub Release: kvcache-ai/ktransformers')).toEqual({ section: 'upstream', module: 'KTransformers' });
		expect(classifySource('GitHub Release: wildersa/ComfyUI-Intel-Arc-XPU')).toEqual({ section: 'upstream', module: 'ComfyUI XPU 生态' });
		expect(classifySource('GitHub Release: KanenasInGreece/a770-builder')).toEqual({ section: 'community', module: 'a770-builder' });
		expect(classifySource('VideoCardz (Windows 驱动与硬件)')).toEqual({ section: 'drivers', module: 'Windows 驱动' });
		expect(classifySource('Mesa (Linux 图形栈 Tag)')).toEqual({ section: 'drivers', module: 'Linux 图形栈' });
		expect(classifySource('开源新项目雷达 (GitHub Discovery)')).toEqual({ section: 'community', module: '开源新项目雷达' });
		expect(classifySource('Reddit r/LocalLLaMA (社区推理生态)')).toEqual({ section: 'community', module: 'Reddit r/LocalLLaMA' });

		// 2. 驱动版本号去重特征键
		expect(extractDriverVersionKey('Intel Arc Graphics Driver 32.0.101.6632 WHQL')).toBe('driver:101.6632');
		expect(extractDriverVersionKey('No driver version here')).toBeNull();

		// 3. 新项目发现雷达过滤逻辑
		const known = new Set(['mistvvk/xestrata']);
		const history = { 'user/existing-xpu-tool': { stars: 60 } };

		// 命中已知仓库 -> 跳过
		expect(isValuableNewRepo({
			full_name: 'MistVVK/XeStrata',
			description: 'SYCL inference engine for Intel Arc GPUs',
			stargazers_count: 500,
		}, known, history)).toBe(false);

		// 同名非 GPU 项目（如 Arc Browser 主题） -> 跳过
		expect(isValuableNewRepo({
			full_name: 'someone/arc-clean-theme',
			description: 'A sleek CSS theme for Arc browser users',
			stargazers_count: 200,
		}, known, history)).toBe(false);

		// 真正的 XPU/SYCL 新项目 -> 通过
		expect(isValuableNewRepo({
			full_name: 'dev/sycl-flash-moe',
			description: 'Fast MoE SYCL kernels for Intel Arc B580 XPU inference',
			stargazers_count: 42,
		}, known, history)).toBe(true);

		// 历史已报道仓库未翻倍 -> 不刷屏
		expect(isValuableNewRepo({
			full_name: 'user/existing-xpu-tool',
			description: 'OpenVINO and SYCL GPU monitoring utility',
			stargazers_count: 90,
		}, known, history)).toBe(false);

		// 历史已报道仓库 Star 暴涨（>= 160） -> 触发二次里程碑报道
		expect(isValuableNewRepo({
			full_name: 'user/existing-xpu-tool',
			description: 'OpenVINO and SYCL GPU monitoring utility',
			stargazers_count: 180,
		}, known, history)).toBe(true);

		// 4. CI skip test 即使含 crash 也不拿高分，且同源限额防止单一仓库霸屏
		const ciSkipItem = {
			source: 'intel/intel-xpu-backend-for-triton (Commit/Patch)',
			title: '[vLLM][CI] Skip the vLLM kda test that crashes with SIGFPE (#8777)',
			url: 'https://github.com/intel/intel-xpu-backend-for-triton/commit/1234567',
			summary: '',
		};
		expect(scoreItemImportance(ciSkipItem)).toBeLessThan(15);

		const floodItems = Array.from({ length: 8 }, (_, idx) => ({
			source: '上游合入: intel/torch-xpu-ops',
			title: `Optimize XPU kernel #${idx}`,
			url: `https://github.com/intel/torch-xpu-ops/pull/${100 + idx}`,
			summary: 'SYCL kernel optimization',
		}));
		floodItems.push({
			source: '开源新项目雷达 (GitHub Discovery)',
			title: 'dev/new-sycl-runner (⭐ 88)',
			url: 'https://github.com/dev/new-sycl-runner',
			stars: 88,
			summary: 'SYCL runner',
		});
		const capped = filterAndRankItems(floodItems, [], 15, 20, 3);
		const opsCount = capped.filter(i => i.source === '上游合入: intel/torch-xpu-ops').length;
		expect(opsCount).toBe(3);
		expect(capped.some(i => i.source.includes('开源新项目雷达'))).toBe(true);
	});

	it('filters archive tags, multi-platform releases, and high-frequency release floods', () => {
		const cutoff = new Date('2026-12-22T00:00:00.000Z');
		const entries = [
			{ title: 'archive/flattened-v1.6.2', updated: '2026-12-23T05:00:00.000Z', rawText: 'Intel Arc archive' },
			{ title: '2026.12.23.03', updated: '2026-12-23T04:00:00.000Z', rawText: 'Intel Arc B70 fix' },
			{ title: '2026.12.23.02', updated: '2026-12-23T03:00:00.000Z', rawText: 'Intel XPU kernel update' },
			{ title: '2026.12.23.01', updated: '2026-12-23T02:00:00.000Z', rawText: 'Intel Arc older release' },
			{ title: 'cuda-only-release', updated: '2026-12-23T06:00:00.000Z', rawText: 'Improved CUDA Hopper performance' },
		];

		// 纯 Intel 仓库：跳过 archive/，按最新时间截断前 2 条
		const purePicked = selectAtomReleaseEntries(entries.slice(0, 4), { cutoffDate: cutoff, intelOnly: false, maxPerRepo: 2 });
		expect(purePicked.map(e => e.title)).toEqual(['2026.12.23.03', '2026.12.23.02']);

		// 多平台仓库：跳过仅 CUDA 的 release，仅保留含 Intel/XPU 的最新 2 条
		const multiPicked = selectAtomReleaseEntries(entries, { cutoffDate: cutoff, intelOnly: true, maxPerRepo: 2 });
		expect(multiPicked.map(e => e.title)).toEqual(['2026.12.23.03', '2026.12.23.02']);

		// 新项目雷达每天最多占 3 条，防止积压仓库霸占版面
		const radarFlood = Array.from({ length: 6 }, (_, idx) => ({
			source: '开源新项目雷达 (GitHub Discovery)',
			title: `dev/repo-${idx} (⭐ 150)`,
			url: `https://github.com/dev/repo-${idx}`,
			stars: 150,
			summary: 'SYCL inference kernels for Intel Arc GPU',
		}));
		radarFlood.push({
			source: 'GitHub Release: SergiioB/xe-serve',
			title: 'xe-serve v0.19.0',
			url: 'https://github.com/SergiioB/xe-serve/releases/tag/v0.19.0',
			summary: 'Intel Arc B70 release',
		});
		const radarCapped = filterAndRankItems(radarFlood, [], 15, 20, 5);
		expect(radarCapped.filter(i => i.source.includes('开源新项目雷达')).length).toBe(3);
		expect(radarCapped.some(i => i.source.includes('xe-serve'))).toBe(true);
	});

	it('blocks Blackwell/CUDA/Metal non-Intel items and extracts Intel-only release excerpts', () => {
		// 1. 多平台 PR 中混入的 CUDA / Blackwell / 通用 PR 全部拦截
		expect(isIntelBackendRelevant({
			source: '上游合入: Tessera (Intel/XPU)',
			title: 'perf(cuda): optimize Blackwell BF16 matmul, narrow, and fused SwiGLU/multi prefill kernels',
		})).toBe(false);
		expect(isIntelBackendRelevant({
			source: '上游合入: Tessera (Intel/XPU)',
			title: 'perf(cuda-linear): warp-specialized 2D TMA planar MXFP8 prefill GEMM (WS128)',
		})).toBe(false);
		expect(isIntelBackendRelevant({
			source: '上游合入: Strata (XPU/SYCL)',
			title: '[Engine] Fix probe_pcie_h2d_gbps ASPM Gen1/Gen2 sleep regression on laptop CUDA GPUs',
		})).toBe(false);
		expect(isIntelBackendRelevant({
			source: '上游合入: Tessera (Intel/XPU)',
			title: 'feat(mla): add GLM-5.4 looped decoder and mixed MXFP4/FP8 loading',
		})).toBe(false);
		expect(scoreItemImportance({
			source: '上游合入: Tessera (Intel/XPU)',
			title: 'perf(cuda): optimize Blackwell BF16 matmul',
			url: 'https://github.com/kindlingai/tessera/pull/4512',
			summary: 'Blackwell SM100 optimization',
		})).toBeLessThan(0);

		// 2. 真正的 Intel/XPU/SYCL PR（包括修 XPU 上的 CUDA 假设）必须放行
		expect(isIntelBackendRelevant({
			source: '上游合入: vLLM (upstream XPU)',
			title: '[XPU][KV Connector] Fix MooncakeStoreConnector CUDA assumption on Intel XPU',
		})).toBe(true);
		expect(isIntelBackendRelevant({
			source: '上游合入: Tessera (Intel/XPU)',
			title: 'intel-attention: add Xe2 SIMD16 block_read8 listed_split on 0xe223',
		})).toBe(true);
		expect(isIntelBackendRelevant({
			source: '上游合入: SGLang (XPU)',
			title: '[Feat] [Intel] disaggregation: Support PD incremental KV transfer on XPU',
		})).toBe(true);
		expect(isIntelBackendRelevant({
			source: '上游合入: PyTorch (torch.xpu)',
			title: 'Fix flaky tensor copy check',
		})).toBe(true);
		expect(isIntelBackendRelevant({
			source: '上游合入: llama.cpp (sycl/openvino/intel)',
			title: 'openvino: multimodal, MoE and recurrent model updates',
		})).toBe(true);

		// 3. 多平台 Release 只抽取 Intel 行，无 Intel 行的版本（如纯 Apple Silicon / CUDA 版）直接丢弃
		const cutoff = new Date('2026-12-22T00:00:00.000Z');
		const multiReleases = [
			{
				title: 'TensorFold 1.4.10',
				updated: '2026-12-25T13:25:00.000Z',
				rawText: 'Apple Silicon EXL3 decode acceleration\nQwen4 CUDA UTQ serving\nBlackwell sm_120 fast path',
			},
			{
				title: 'v0.8.22',
				updated: '2026-12-24T03:45:00.000Z',
				rawText: 'mla: add GLM-5.4 looped decoder\nintel-attention: add Xe2 SIMD16 block_read8 listed_split on 0xe223\ncuda: Blackwell fused SwiGLU',
			},
			{
				title: 'KTransformers v0.7.3',
				updated: '2026-12-23T12:00:00.000Z',
				rawText: 'Full fine-tuning on CUDA\nThe Intel and Ascend features below require platform-specific source builds.\nAdded an optional XMX expert backend for Panther Lake integrated GPUs.',
			},
		];
		const excerpts = selectAtomReleaseEntries(multiReleases, { cutoffDate: cutoff, intelOnly: true, maxPerRepo: 2 });
		expect(excerpts.map(e => e.title)).toEqual(['v0.8.22', 'KTransformers v0.7.3']);
		expect(excerpts[0].summary).toContain('Xe2 SIMD16');
		expect(excerpts[0].summary).not.toContain('GLM-5.4');
		expect(excerpts[0].summary).not.toContain('Blackwell');
		expect(excerpts[1].summary).toContain('Panther Lake');
		expect(excerpts[1].summary).not.toContain('CUDA');
		expect(extractIntelReleaseSummary('No AMD/Intel/Apple hardware on this machine')).toBe('');

		// 4. 新项目雷达排除百度昆仑芯等非 Intel XPU 与无关流体模拟
		expect(isValuableNewRepo({
			full_name: 'baidu/vLLM-Kunlun',
			description: 'Kunlun XPU inference engine plugin for vLLM',
			stargazers_count: 500,
		})).toBe(false);
		expect(isValuableNewRepo({
			full_name: 'Shamrock-code/Shamrock',
			description: 'Astrophysics fluid simulation framework supporting SYCL and CUDA',
			stargazers_count: 72,
		})).toBe(false);
		expect(isValuableNewRepo({
			full_name: 'sgl-project/sgl-kernel-xpu',
			description: 'Intel XPU optimized kernel library for SGLang inference',
			stargazers_count: 41,
		})).toBe(true);

		// 5. HTML 实体解码
		expect(decodeHtmlEntities('Intel&#039;s &quot;Nova Lake-P&quot; &amp; Xe3P')).toBe('Intel\'s "Nova Lake-P" & Xe3P');
	});
});
