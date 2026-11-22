# 2026-11-22 更新重点与方法边界

- 文档及两层来源快照：2026-11-22（Asia/Hong_Kong）。
- arXiv新增收录342篇：221篇原始首发晚于11月16日，121篇为旧文补收；不能都算本周新论文。
- 移出67篇：63篇滚出三年窗口；4篇按当前官方元数据不再符合现行准入规则，已逐条复查，不代表撤稿或不相关。
- 会议来源补入DexMachina的ICML 2026官方记录，纠正1篇ICRA workshop误列；41篇检索曾漏回的ICRA正式论文逐条核对DOI后保留。
- 专题新增25条有明确范围的人工来源核查，库内已核查81条；外部基础文献16条另外计数。人工核查不代表独立复现或全库全文审阅。

## 新首发重点

以下8篇原始首发晚于2026-11-16；会议录用状态不由arXiv收录推断。

| 论文 | arXiv首发（UTC日期） | 主要比较点 |
| --- | --- | --- |
| [TacPilot: Does Touch Need to Be Everywhere?](https://arxiv.org/abs/2611.23804) | 2026-11-18 | 冻结ACT，以触觉残差修正末端与夹爪；感知刷新和动作干预由独立门控决定。 |
| [TipDex-VTLA: Learning When to Refine Actions with Touch for Dexterous Manipulation](https://arxiv.org/abs/2611.25683) | 2026-11-19 | 用视觉动作一致性与时间对齐的触觉预测误差调节执行中修正，比较不同光照下的灵巧操作。 |
| [TacInno: Teaching Vision-Language-Action Models the Contact Dynamics Beyond Vision and Action](https://arxiv.org/abs/2611.26405) | 2026-11-19 | 将视觉和已执行动作难以解释的未来触觉变化编码为训练目标，减少触觉监督的冗余。 |
| [3DTouch: A Tactile-aware VLA Model with 3D Geometric Relations for Dexterous Manipulation](https://arxiv.org/abs/2611.23961) | 2026-11-18 | 在机器人基座系对齐RGB-D点云与五指触觉位置/力向量，以手物和物物几何关系条件化VLA动作专家。 |
| [CoRA-VTLA: Contact-Guided Attention and Queryable Response Memory for Tactile Post-Training](https://arxiv.org/abs/2611.23963) | 2026-11-18 | 用可查询动作响应记忆与接触区域注意力监督为预训练VLA补充触觉信息。 |
| [TapTacTouch: Shape Completion from Sparse Tactile Contacts with Geometric Priors](https://arxiv.org/abs/2611.24207) | 2026-11-18 | 把灵巧手稀疏接触转为3D约束，以多尺度GPIS和几何先验补全物体表面；不依赖视觉或预训练形状模型。 |
| [Improving Imitation Policies for Multi-Phase Tasks through Residual Learning Allocation](https://arxiv.org/abs/2611.25320) | 2026-11-19 | 用阶段性控制器替换的完成增益分配残差RL预算，区分失败被发现的阶段与值得纠正的阶段。 |
| [A^2-VLA: Adapting Vision-Language-Action Policies to New Tools through Agentic Affordance Discovery](https://arxiv.org/abs/2611.25656) | 2026-11-19 | 将工具功能区作为可检验的可供性假设，在重建仿真中修订，再条件化π0.5以适应未见工具。 |

## 避免混淆的比较边界

- **TacPilot**：对7维基动作加有界修正；动作中的绝对夹爪命令不是“绝对残差”。感知刷新与动作干预门控分开。局部缓存节省来自离线消融，不是在线实机提速证据；实机四任务为定性验证，量化完整任务表在仿真。
- **TipDex-VTLA**：残差加在Action Expert内部特征上，由后续网络更新尚未执行的动作，不能直接记作关节命令相加。
- **TacInno**：innovation是训练中的触觉监督信号，不归入动作残差；部署仍保留触觉输入。
- **Residual Learning Allocation**：仿真质点对接与双臂装配。全状态替换控制器用于示范及训练预算估计，最终残差执行仍使用task monitor给出的阶段索引。阶段起点恢复只用于训练；held-out评测从完整任务reset开始。
- **TapTacTouch**：稀疏触觉形状重建，不是已验证的重定向控制或操作成功方法。
- **A²-VLA**：跨工具功能与轨迹迁移，作为相邻比较；不能直接当作人手到多指手重定向。

## 旧窗与边界日期单列

| 论文 | 原始首发 | 本轮处理 |
| --- | --- | --- |
| [From Human Videos to Bimanual Dexterous Manipulation Data: Confidence-Guided RL Refinement of Video Priors](https://arxiv.org/abs/2611.21908) | 2026-11-16 | 边界日期或旧窗首发，人工核查新增 |
| [WinDEX: Metric 3D Hand Motion Reconstruction in the Wild for Dexterous Teleoperation and Policy Learning](https://arxiv.org/abs/2611.21143) | 2026-11-16 | 边界日期或旧窗首发，人工核查新增 |
| [ReRead: Wrong Predictions, Useful Representations - Correcting Frozen Robot Policies by Re-reading Their Own Representations](https://arxiv.org/abs/2611.20465) | 2026-11-16 | 边界日期或旧窗首发，人工核查新增 |
| [DexFormer 2.0: Towards a Cross-Embodiment Foundation Policy for Dexterous Grasping](https://arxiv.org/abs/2611.20273) | 2026-11-15 | 11月15日首发、11月17日修订；不是11月16日后的新首发 |

PriDex首发为11月16日21:23:58 UTC，对应香港11月17日；增量统计沿用arXiv原始UTC日期。TouchBridge在11月17日的v2修订与其10月29日首发分开记录。

另补充13篇既有核心论文的定向核查，包括OATH、DexForge、GRASP、DexOAK、TopoRetarget、ReForce、TouchBridge、DONIC、DexSeed、EgoCPT、Kinematic-Tactile、DexH2R与AcrossDEX。OATH与DexH2R的实机开环播放、ReForce的行为克隆力跟踪、TouchBridge触觉仅用于重定向均在逐条边界中说明。

## 可审计记录

- [源数据增减与覆盖边界](catalog-refresh-2026-11-22.md)
- [四篇arXiv准入复查与workshop纠正](../data/catalog-refresh-2026-11-22-admission-review.json)
- [41篇正式会议论文保留证据](../data/catalog-refresh-2026-11-22-conference-retention.json)
- [人工核查与分类决定](../data/catalog-refresh-2026-11-22-curation-review.json)
- [灵巧操作、重定向、接触专题](../papers/focus/dexterous-retargeting-contact/README.md)

来源覆盖仍受声明的十个会议检索范围及arXiv cs.RO（含交叉分类）三年窗口、准入规则限制。候选数核对一致不能证明全球文献完整，也不能保证自动分类全部正确。
