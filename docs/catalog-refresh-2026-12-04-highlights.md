# 2026-12-04 更新 · 灵巧手重定向、接触与执行修正

arXiv 三年窗口已更新到 **2026-12-04**。实际候选 **36,002** 条，与 API 声明数量相同。已纳入 **28,326** 条，库内最新首发日期为 **2026-12-03**（UTC）。

新增收录 **1,165** 条，其中 **1,004** 条在上次快照之后首发，**161** 条为旧文补收。移出 **130** 条，其中 **123** 条滚出三年窗口。窗口内的变化见逐条刷新记录。

本轮会议索引的两次全量抓取在 ICRA 查询阶段收到 HTTP 429，会议普查保留 **2026-11-22** 的 **4,535** 条完整快照。两篇较早的 RSS 2026 论文已补官方来源。

本批核查 **15** 篇近期首发与 **2** 篇旧文，共 **17** 篇。核查范围是所列来源与部分方法、实验章节。

## 做实验对照时先对齐三件事

**对齐重定向的输出。** DexEngine 生成可用于训练的整臂手轨迹，Dexify 与 Toccata 用模型梯度训练跟踪策略，ReDexT 比较动作残差策略的训练多样性。先固定手型、对象分组、IK 初值、力矩上限及任务完成判据，再比较轨迹质量、接触保持、成功率和总处理成本。

**分开零样本和目标适配。** ReDexT 的主表报告 Sharpa 仿真上的零样本结果与在评价目标上追加训练后的结果。Dexify 的主 XHAND 仿真使用放大的扭矩上限，Sharpa 额定上限结果来自另训练的策略。对照表应逐项标记手型、上限、目标是否参与适配及适配预算。

**标明反馈接在哪里。** DexDuet 的真机开环播放、DexMimicAnything 的动捕反馈和 RT²C 的真机触觉修正回答不同的问题。做执行对照时记录反馈模态、更新时间、是否允许回放或修正，以及失败归属到哪一阶段。

## 近期首发核查

| 论文 | 首发（UTC） | 方法 | 实验证据边界 |
| --- | --- | --- | --- |
| [DexEngine: Scaling Human Demonstrations into Physically Executable Whole-Robot Data](https://arxiv.org/abs/2611.33579) | 2026-11-25 | 从9套人手物体数据构造整臂手示教：先做可达摆放、臂部逆运动学与时序调整，再用仿真残差强化学习纠正轨迹；按物体跟踪质量筛选。 | 残差用于仿真生成数据。RB-Y1配双Wuji 2的真机实验分开比较录制轨迹开环重放与GR00T策略，每任务和摆放等级5次。期望摆放与留出摆放单列。 |
| [Dexify: Dexterous Hand-Object Retargeting Made Easy with a Differentiable World Model](https://arxiv.org/abs/2611.41056) | 2026-11-30 | 用手相对坐标中的物体几何建模接触，在可微世界模型的想象轨迹内反传训练重定向策略。左右手经镜像共享网络，单手和双手片段可共同训练。 | XHAND主结果的手指力矩上限为实物上限的4倍。Sharpa Wave使用1倍上限的70.3%零样本由独立训练策略在仿真测得，不能当作真机或跨手零样本。 |
| [ReDexT: Training Diversity Improves Residual Policy Generalization for Dexterous Retargeting](https://arxiv.org/abs/2612.02194) | 2026-12-01 | 先扰动已优化的种子控制序列、保持期望轨迹，再引入更多以逆运动学命令为基础的动作。消融分别核查控制扰动和动作覆盖。 | 256条主要结果来自Sharpa单手仿真，56.12%零样本与对目标继续更新10k次后的81.38%分别报告。不同手另行训练，基线含不同手型和仿真器。 |
| [DexDuet: Learning Contact-Preserving Bimanual Dexterity from Human Demonstrations](https://arxiv.org/abs/2611.30495) | 2026-11-23 | 用手图结构和手物接触两个奖励保留人手交互。双手共享网络权重并互相读取对方状态，按易失败的阶段调整仿真初始化及物体辅助。 | 定量闭环比较来自仿真。Franka＋Allegro 和 Unitree G1＋Inspire 的实机展示播放仿真轨迹。双手在同一策略内共享参数，每条示教分别训练。 |
| [DexFaith: Faithful Dexterous Replay from Monocular Videos via Metric Anchoring and Replay Verification](https://arxiv.org/abs/2612.01407) | 2026-12-01 | 先以校正焦距和物体剪影锚定单目重建的公制尺度，再在仿真重放若干候选抓取。评估同时核对能否执行、物体运动是否忠实。 | 224条DexYCB确认片段的机器人评估在MuJoCo中。相同执行器下比较9次校验和36次迭代优化，结论限于这套初值、执行器和预算。 |
| [Toccata: Scaling Dexterous Hand-Object Tracking with Physics Simulation Gradients](https://arxiv.org/abs/2612.06199) | 2026-12-03 | 面向接触前后梯度问题，用带符号距离指导预接触，并令模型通过预测接触扳手更新物体。利用模型梯度训练参考跟踪策略并按接触阶段诊断梯度。 | Wuji手模型在环境动力学随机化条件下仿真，基准含1,944条轨迹（含训练与测试）。模拟相机跟踪器加入延迟和噪声，不能当成真实传感器实验。 |
| [DexMimicAnything: Learning Generalizable In-Hand Manipulation Skills from Human Demonstrations](https://arxiv.org/abs/2611.39288) | 2026-11-29 | 从40.1小时DexEmpla学习参考跟踪器，以物体局部表面编码和手物世界模型训练一套策略覆盖旋转、平移和重抓等手内动作。 | Wuji Hand 2＋Tianji 7轴臂真机使用光学动捕提供腕和物体位姿。未见工具的运动跟踪和遥操作分开评估，仿真的未见物体分数不等同于任意场景部署。 |
| [EMR: Efficient and High-Fidelity Motion Retargeting for Humanoids and Dexterous Hands](https://arxiv.org/abs/2612.03948) | 2026-12-02 | 统一求解足部、手部与全身运动学重定向。预先构建碰撞代理，将接触和防穿透约束线性化并限制约束规模。 | 主要比较两种人形平台和两种手型的单线程算时、穿透与几何接触。§5.5 还用 Unitree G1 全身参考训练下游仿真闭环策略。动态全身手物交互和闭环抓取稳定性需另验。 |
| [MXI-ReTac: When to Intervene and How to Correct in Contact-Rich Visuotactile Manipulation](https://arxiv.org/abs/2611.37034) | 2026-11-27 | Plan AVE 按观测有效性调整视觉、触觉权重。Exec AVE 选择保持、修正或提前重规划并调节残差增益。修正头使用离线示教观测上时间对齐的重规划分歧训练。 | 真实四项用天机双臂平台与Xense触觉夹爪，另有Franka→UR5e及Panda→Allegro的仿真迁移。不能把仿真的跨手迁移归于真机多指验证。 |
| [RT²C: Closing the Tactile Feedback Loop in Real-Time Chunking for Dexterous Manipulation](https://arxiv.org/abs/2611.38170) | 2026-11-27 | 异步主干继续出动作块，反射触觉模块在滑窗上据最新触觉与本体反馈进行去噪精修。接管前把主干计算期间的反馈按时间顺序在新块上重放。 | Sharpa North双臂搭载两只22自由度W01和指尖传感器，10个真机双手任务，30Hz发送控制。反馈重放的内部输出丢弃，机器人只收到实际执行时刻的命令。 |
| [Contact-WAM: Unifying Geometry and Touch in World Action Models](https://arxiv.org/abs/2612.01086) | 2026-12-01（2026-12-02 修订） | 联合预测未来外观、3D 几何、语义和触觉。共享主干单次前向，轻量 ODE 头按动作步积分臂指令，独立头输出绝对夹爪开度。 | 12月1日首发、12月2日修订。UR5e 双指夹爪执行 32 步预测中的 16 步再重规划。USB 和以太网插入各 30 次／方法，推理时移除触觉的消融在训练中已见过缺模态。单次前向速度比针对动作解码。 |
| [DexTacHIL-RL: Task-Constrained Human Intervention for Visuo-Tactile Dexterous Reinforcement Learning](https://arxiv.org/abs/2612.05756) | 2026-12-03 | 从手把手示教的关键关节姿态构造LEAP手路径。人可干预，策略也输出沿同一条路径的进度增量；接触状态由视觉与指尖触觉估计。 | 真实4项接触任务依赖任务特定路径、传感器及奖励分类器。球搬运和拧盖串联两个子策略，结果不能外推为无结构先验的长程端到端学习。 |
| [Dual-Channel Human Intervention Learning and Variable Residual Authority for Frozen-VLA Residual RL](https://arxiv.org/abs/2612.05206) | 2026-12-03 | 把接管信息分给三处：修正量监督动作残差，接管前的自主动作影响评估器，超过可修正范围的干预调节残差幅度上限。 | 三项 UR5e 平行夹爪真机任务中，论文仅将插孔列为接触丰富任务。控制器关闭旋转，以 10 Hz 控制平移和夹爪。 |
| [Models Matter: Physical Interaction Effects Reveal the Necessary Model Structure for Reliable Contact-Rich Manipulation Learning](https://arxiv.org/abs/2611.35929) | 2026-11-26（2026-11-30 修订） | 在22种真实插入任务中比较具身、交互和工艺先验的不同组合。关注受压力、形变、紧配合、夹持和摩擦影响的控制结构。 | 当前版本v2（11月30日修订，11月26日首发）。Franka Panda固定工装，目标位姿由示教提供。双臂生产率是由单臂测量外推，非双臂生产实测。 |
| [DexHOI: A Dataset of High-Speed Hand-Object Interactions for Understanding and Learning Dexterous Manipulation](https://arxiv.org/abs/2611.39826) | 2026-11-29 | 以8台同步400Hz相机记录人手物体高速操作。272段、17项任务、约1,100万帧，提供手重建、物体动力学预测和机器人学习基准。 | Wuji Hand 2和Sharpa W01转笔示例在MuJoCo仿真评估不同示教抽样率的物体状态奖励，不等同于实机成功率或通用手策略。 |

## 已发表旧文的来源补核

- [Functional Force-Aware Retargeting from Virtual Human Demos to Soft Robot Policies](https://www.roboticsproceedings.org/rss22/p202.html)。SoftAct 用虚拟示教的手物接触位置和力，将机器人手指按负载分给人手手指，再沿手表面用测地距离和力幅值加权，修正指尖目标。重定向阶段的指尖目标偏移由显式加权规则计算。后续扩散策略从重定向轨迹学习，原文没有将该指尖偏移训练为残差策略。
- [Contact-Grounded Policy: Dexterous Visuotactile Policy with Generative Contact Grounding](https://www.roboticsproceedings.org/rss22/p005.html)。CGP 联合扩散生成未来实际机器人状态和触觉潜变量，再用接触一致性映射生成顺应控制器所跟踪的目标关节状态。接触一致性映射学习预测相对实际状态的目标偏移。部署时对每个预测时间步的状态和触觉做映射，该偏移属于目标状态残差，区别于扩散网络的残差层。

[完整增减与来源记录](catalog-refresh-2026-12-04.md) · [覆盖说明](coverage-report.md) · [接触与灵巧操作专题](../papers/focus/dexterous-retargeting-contact/README.md)
