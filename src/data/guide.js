/*
 * 使用说明（/guide）：面向用户，三种语言结构相同
 * 块类型：p 段落 · ul 列表 · ol 步骤 · table 表格 · note 提示框 · links 页面内链接（route 为路由路径或 { path, query }）
 * 界面名称与各语言的 i18n 文案保持一致；修改界面文案时请同步这里
 */

const NORCIA = { path: '/scenario', query: { src: 'emsc', id: '20161030_0000029' } }
const ITCF = { path: '/scenario', query: { src: 'fault', fault: 'ITCF00Q' } }

export const GUIDE = {
  zh: {
    title: '使用说明',
    lead: '本说明介绍 Urban Active Fault DB — Demo 的各项功能、需要哪些数据、如何录入真实地震，以及如何阅读结果。',
    print: '打印 / 保存为 PDF',
    toc: '目录',
    sections: [
      {
        id: 'about', title: '1. 这是什么',
        blocks: [
          { p: '这是一个城市活动断层与地震应急的演示系统。它由此前的城市活动断层信息系统改造而来：原始数据已替换为欧洲公开数据，界面提供中文、英文、德文三种语言。' },
          { p: '它回答四个问题：' },
          { ul: [
            '某个地点离已知活动断层有多远？周边发生过多少地震？',
            '哪些断层附近近期有地震活动？',
            '如果发生某次地震，哪里震感最强、多少城镇和人口受影响？',
            '震后 12 小时内应该先做什么？结果如何出成规范的图件？'
          ] },
          { ul: [
            '在浏览器中使用（Chrome、Edge、Firefox），无需登录或安装。',
            '右上角可切换语言。',
            '每个页面的状态都写在网址里：复制网址发给别人，打开后看到的是同样的结果。'
          ] },
          { note: '本系统基于公开数据，仅用于演示和培训；不能替代专业的地震危险性评估和官方应急信息。' }
        ]
      },
      {
        id: 'quick', title: '2. 五分钟上手',
        blocks: [
          { p: '用 2016 年 10 月 30 日意大利诺尔恰 M6.5 地震走一遍完整流程：' },
          { ol: [
            '首页点卡片 3「地震情景与影响预评估」，选示例「真实地震：诺尔恰 2016-10-30 M6.5」（或点下方链接）。',
            '查看左侧的烈度表和受影响城镇列表。点列表中的一行，地图会定位到该城镇。',
            '在「模型 vs 实测」中点「查看对比」，看预测烈度与民众有感报告的差别。',
            '点「生成震后 12 小时行动清单」。表单已自动填好，核对后点「生成行动清单」。',
            '回到首页点卡片 5「专题制图」，选「地震影响预评估图」，点「开始制图」，在版面预览中点「PNG (300 dpi)」或「PDF (A4)」下载。'
          ] },
          { links: [{ label: '打开诺尔恰情景', route: NORCIA }, { label: '打开断层情景 ITCF00Q', route: ITCF }] }
        ]
      },
      {
        id: 'modules', title: '3. 各功能模块',
        blocks: [
          { h: '场地查询' },
          { p: '输入地址、城市或「纬度, 经度」，或直接点击地图。结果包括：最近的已知活动断层及距离、附近的断层、50 km 内的地震次数（最大一次和最近一次）。在地图上点击某次地震，可以「以此地震生成情景」。' },
          { h: '断层活动性' },
          { p: '把每条 EFSM20 断层按迹线 10、20 或 30 km 内 M ≥ 4.5 地震的次数排序。点击断层可看逐年地震次数，也可以「在此断层上模拟地震」。' },
          { h: '断层与地震地图' },
          { p: '浏览全部图层和四个案例区：维也纳盆地、意大利中部 2016–17 地震序列、科林斯湾、穆尔西亚。' },
          { h: '地震情景与影响预评估' },
          { p: '情景有三种来源：' },
          { ul: [
            '真实地震：取自 EMSC 目录，或「最新地震」列表中的 EMSC 实时速报。',
            '断层情景：假设在某条断层上发生地震。',
            '手动输入：自己填写参数。'
          ] },
          { p: '页面显示：' },
          { ul: [
            '预测烈度分区图。',
            '烈度表：各烈度区的面积、城镇数和人口。',
            '受影响城镇列表。',
            '不确定性说明。'
          ] },
          { p: '可以调整震级和深度，结果会立即重算。诺尔恰地震另有「模型 vs 实测」对比。' },
          { h: '震后 12 小时行动清单' },
          { p: '表单字段：地震名称、类型、经纬度、震级、深度、发震时刻、参考位置、烈度衰减模型。' },
          { p: '生成的清单：' },
          { ul: [
            '分 0–1、1–3、3–6、6–12 小时四个时段。',
            '每项都有具体时间点，用 UTC 和当地时间分别显示。',
            '可以导出 Markdown，也可以打印或保存为 PDF。',
            '「在情景页打开」可以继续查看这次地震的烈度分区。'
          ] },
          { h: '专题制图' },
          { p: '把分析结果做成 A4 横版、300 dpi 的成果图，导出 PNG 或 PDF。共三种图件：' },
          { ul: [
            '活动断层探测图：场地查询的结果。',
            '地震影响预评估图：当前地震情景。',
            '断层活动性图：断层按附近地震次数着色。'
          ] },
          { p: '可以选择制图范围（当前视野、内容范围或框选），填写图名和制图单位，并加入位置概览图。' },
          { h: '数据来源' },
          { p: '列出全部数据的许可和署名、计算方法和局限性。' }
        ]
      },
      {
        id: 'maps', title: '4. 专题制图有什么用',
        blocks: [
          { p: '网页上的地图会随操作变化，不适合存档或直接放进报告。专题制图把某一次分析结果固定成一张版面完整、可以打印的图：' },
          { ul: [
            '报告附图：用于评估报告、项目成果或培训材料。',
            '会商与汇报：打印出来或放进幻灯片，给不使用本系统的人（决策者、应急部门、公众）看。',
            '存档与比对：同一范围、不同情景或不同时间的图可以并排比较。'
          ] },
          { p: '每张图都带有：' },
          { ul: [
            '图名和副标题',
            '图例',
            '比例尺',
            '指北针',
            '经纬度注记和坐标参考系',
            '位置概览图',
            '数据来源与许可',
            '免责声明',
            '制图单位和制图日期'
          ] },
          { p: '这些是正式成果图通常要求具备的要素。原系统的专题制图模块就是用来出这类成果图的。' }
        ]
      },
      {
        id: 'data', title: '5. 数据：需要什么、从哪里来、怎么录入',
        blocks: [
          { p: '使用本系统不需要准备任何数据，下表的数据都已内置：' },
          { table: {
            head: ['数据', '用途', '来源与许可'],
            rows: [
              ['地震目录', '地震点、真实地震情景、断层活动性', 'EMSC-CSEM，CC BY 4.0（欧洲 M ≥ 4.5，1998 年至今；案例区另有更小的地震）'],
              ['活动断层', '断层图层、距离、断层情景', 'EFSM20（欧洲）、QAFI（伊比利亚）、NOAFaults（希腊）'],
              ['城镇', '受影响城镇列表', 'GeoNames（人口 1000 以上），CC BY 4.0'],
              ['人口格网', '各烈度区人口', 'GHS-POP R2023A 2020 年，欧盟 JRC，CC BY 4.0'],
              ['有感报告', '诺尔恰「模型 vs 实测」', 'EMSC-CSEM，CC BY 4.0'],
              ['烈度公式', '预测烈度', 'Allen, Wald & Worden (2012)'],
              ['底图', '地图背景', 'Esri World Light Gray Canvas']
            ]
          } },
          { h: '如何录入一次真实地震' },
          { ol: [
            '刚发生的地震（推荐）：打开「地震情景」页（不选情景时），左侧面板下方是「最新地震（EMSC 实时）」列表。页面打开期间，新地震会通过 EMSC 实时推送自动出现，并弹出提示。点击一行即生成情景。',
            '本地目录中的历史地震：在场地查询或断层活动性的地图上点击该地震，选「以此地震生成情景」。',
            '其他来源的地震（例如 USGS 或本国地震部门的速报）：打开「震后 12 小时清单」表单，类型选「手动输入」，填入经纬度、震级、深度和发震时刻（UTC）。生成清单后，点「在情景页打开」查看烈度分区，再到「专题制图」出图。'
          ] },
          { h: '实时数据是怎么来的' },
          { ul: [
            '列表：网页直接查询 EMSC 地震服务，可选最近 7、30 或 90 天，最低震级 M 4.0、4.5 或 5.0。只列出欧洲及周边（与城镇、人口数据范围一致）。',
            '推送：页面通过 WebSocket 订阅 EMSC 实时服务，新地震通常在发生后几分钟内到达。列表标题旁的绿点表示推送已连接。',
            '速报参数会修订：情景页显示「EMSC 参数更新」时间，点「刷新参数」可取最新值，结果随之重算。',
            '所选地震的参数写在网址里：刷新或分享链接时，即使实时服务不可用，看到的结果也不变。'
          ] },
          { h: '历史目录：快照 + 实时补齐' },
          { p: '地图图层、场地查询和断层活动性使用的欧洲地震目录（M ≥ 4.5）是预先处理好的快照。页面打开时，系统会向 EMSC 补查快照之后的地震，一并显示和统计。页面上的绿色提示条会写明「快照截至某日，另实时补齐 N 次」。' },
          { p: '点提示条上的「仅用快照」，网址会加上 cat=snapshot，所有统计只用快照，同一链接任何时候打开结果都一样。需要写进报告或分享给别人复核时，建议用这种方式。案例区的小地震目录始终是快照。' },
          { note: '不需要也不支持上传文件。' },
          { note: 'EMSC 速报给出的震级不一定是矩震级 Mw（也可能是 mb、ML），本系统按 Mw 近似处理。震后最初几小时内，速报参数还可能修订。' }
        ]
      },
      {
        id: 'read', title: '6. 如何阅读结果',
        blocks: [
          { h: '烈度（MMI）' },
          { ul: [
            '烈度用罗马数字表示：V 中等、VI 强、VII 很强、VIII 严重、IX 及以上猛烈。颜色采用 USGS ShakeMap 图例。',
            '公式只适用于 Mw 5.0–7.9、距离 300 km 以内；超出范围不计算。'
          ] },
          { h: '不确定性（±1σ）' },
          { p: '「7.6 ± 1.1」表示：实际烈度大约有三分之二的可能落在 6.5–8.7 之间。公式没有考虑场地放大效应（软土、盆地），所以局部地区可能明显偏高。' },
          { h: '烈度表' },
          { ul: [
            '面积：该烈度区的面积。',
            '城镇：GeoNames 中人口 1000 以上的城镇数。',
            '人口：GHS-POP 2020 人口格网的合计；鼠标停在数字上，可看城镇人口之和作对照。'
          ] },
          { h: '受影响城镇列表' },
          { p: '按预测烈度从高到低排列，显示人口、距震中距离和 MMI ± 1σ。' },
          { h: '行动清单' },
          { p: '每一项由规则触发，例如：' },
          { ul: [
            '最高烈度 ≥ VII：核查关键设施。',
            'VI 度及以上人口超过 1 万：评估临时安置需求。',
            '震中附近有活动断层：关注余震。'
          ] },
          { p: '措辞是通用示例，不是任何机构的官方预案。' },
          { h: '模型 vs 实测' },
          { ul: [
            '灰点：单条有感报告。',
            '橙点：按距离分段的平均值，点越大报告越多。',
            '蓝线：模型预测；浅蓝带：±1σ 范围。'
          ] },
          { p: '有感报告使用 EMS-98 烈度，模型预测的是 MMI。两者在中等烈度大致可比，但不是同一尺度。' },
          { h: '成果图' },
          { p: '先看副标题（情景、模型、最高烈度），再看图例和图下的数据来源。比例尺以图幅中心为准。' }
        ]
      },
      {
        id: 'limits', title: '7. 局限性',
        blocks: [
          { ul: [
            '烈度公式不考虑场地放大；断层情景用断层迹线近似破裂面。',
            '人口格网为 5 km 分辨率，烈度区边界附近的人口是近似值。',
            '实时补齐的地震和实时列表都是 EMSC 速报，参数可能修订；用「仅用快照」可以得到可复现的结果。断层附近的地震不一定发生在该断层上。',
            '清单为通用示例，不能用于真实应急决策。'
          ] },
          { links: [{ label: '数据来源、方法与局限性（完整版）', route: '/dataSources' }] }
        ]
      }
    ]
  },

  en: {
    title: 'User guide',
    lead: 'This guide explains what Urban Active Fault DB — Demo does, which data it uses, how to enter a real earthquake and how to read the results.',
    print: 'Print / save as PDF',
    toc: 'Contents',
    sections: [
      {
        id: 'about', title: '1. What it is',
        blocks: [
          { p: 'A demo system for urban active faults and earthquake response. It is adapted from an earlier urban active-fault information system: the original data has been replaced with open European data, and the interface is available in English, German and Chinese.' },
          { p: 'It answers four questions:' },
          { ul: [
            'How far is a place from a known active fault, and how many earthquakes have occurred nearby?',
            'Which faults have had recent earthquakes nearby?',
            'If a given earthquake occurs, where is shaking strongest and how many towns and people are affected?',
            'What should be done in the first 12 hours, and how can the results be turned into proper maps?'
          ] },
          { ul: [
            'Use it in a browser (Chrome, Edge, Firefox); no login or installation needed.',
            'Switch the language at the top right.',
            'The state of every page is stored in its address: send the link to someone and they see the same result.'
          ] },
          { note: 'Demo based on public data, for demonstration and training only; not a substitute for professional seismic hazard assessment or official emergency information.' }
        ]
      },
      {
        id: 'quick', title: '2. Five-minute tour',
        blocks: [
          { p: 'Walk through the full workflow with the M6.5 Norcia (Italy) earthquake of 30 October 2016:' },
          { ol: [
            'On the home page, open card 3 "Earthquake scenario & impact pre-assessment" and choose the example "Real earthquake: Norcia 2016-10-30 M6.5" (or use the link below).',
            'Look at the intensity table and the list of affected towns on the left. Click a row to zoom the map to that town.',
            'Under "Model vs observed", click "Show comparison" to compare predicted intensities with public felt reports.',
            'Click "Generate 12-hour response checklist". The form is filled in; check it and click "Generate action checklist".',
            'Back on the home page, open card 5 "Thematic maps", choose "Earthquake impact", click "Create map" and download "PNG (300 dpi)" or "PDF (A4)" from the preview.'
          ] },
          { links: [{ label: 'Open the Norcia scenario', route: NORCIA }, { label: 'Open the ITCF00Q fault scenario', route: ITCF }] }
        ]
      },
      {
        id: 'modules', title: '3. Modules',
        blocks: [
          { h: 'Site check' },
          { p: 'Enter an address, a city or "lat, lon", or click the map. The result shows the nearest known active fault and its distance, other nearby faults, and the number of earthquakes within 50 km (largest and most recent). Click an earthquake on the map and choose "Generate scenario from this earthquake".' },
          { h: 'Fault activity' },
          { p: 'Ranks every EFSM20 fault by the number of M ≥ 4.5 earthquakes within 10, 20 or 30 km of its trace. Click a fault to see earthquakes per year, or "Simulate an earthquake on this fault".' },
          { h: 'Fault & earthquake map' },
          { p: 'Browse all layers and four case-study areas: Vienna Basin, Central Italy 2016–17 sequence, Gulf of Corinth, Murcia.' },
          { h: 'Earthquake scenario & impact pre-assessment' },
          { p: 'A scenario can come from three sources:' },
          { ul: [
            'A real earthquake from the EMSC catalogue, or an EMSC rapid solution from the "Latest earthquakes" list.',
            'A fault scenario: a hypothetical earthquake on a chosen fault.',
            'Manual input: you enter the parameters yourself.'
          ] },
          { p: 'The page shows:' },
          { ul: [
            'A predicted-intensity map.',
            'An intensity table with area, number of towns and population per class.',
            'A list of affected towns.',
            'A note on uncertainty.'
          ] },
          { p: 'Magnitude and depth can be changed and the results update immediately. The Norcia earthquake also has a "Model vs observed" comparison.' },
          { h: '12-hour response checklist' },
          { p: 'Form fields: earthquake name, type, coordinates, magnitude, depth, origin time, reference location and attenuation model.' },
          { p: 'The checklist:' },
          { ul: [
            'Is split into four time windows: 0–1, 1–3, 3–6 and 6–12 hours.',
            'Gives each item a time in UTC and in local time.',
            'Can be exported as Markdown, or printed and saved as PDF.',
            '"Open in scenario page" shows the intensity map for the same earthquake.'
          ] },
          { h: 'Thematic maps' },
          { p: 'Turns a result into an A4 landscape map at 300 dpi, exported as PNG or PDF. There are three map types:' },
          { ul: [
            'Active faults: the site-check result.',
            'Earthquake impact: the current scenario.',
            'Fault activity: faults coloured by the number of nearby earthquakes.'
          ] },
          { p: 'You can choose the extent (current view, content or a drawn box), set the title and organisation, and add an overview map.' },
          { h: 'Data sources' },
          { p: 'Lists every dataset with its licence and credit, the methods and the limitations.' }
        ]
      },
      {
        id: 'maps', title: '4. Why thematic maps?',
        blocks: [
          { p: 'A web map changes as you use it and is not suitable for archiving or for a report. A thematic map fixes one result as a complete, printable map:' },
          { ul: [
            'Report figures: assessment reports, project deliverables and training material.',
            'Briefings: printed or in slides, for people who do not use the system (decision makers, emergency services, the public).',
            'Archiving and comparison: maps of the same area for different scenarios or dates can be placed side by side.'
          ] },
          { p: 'Every map includes:' },
          { ul: [
            'Title and subtitle',
            'Legend',
            'Scale bar',
            'North arrow',
            'Graticule labels and coordinate reference system',
            'Overview map',
            'Data sources and licences',
            'Disclaimer',
            'Organisation and date'
          ] },
          { p: 'These are the elements usually required of a formal map. In the original system, the thematic mapping module produced maps of this kind.' }
        ]
      },
      {
        id: 'data', title: '5. Data: what is needed, where it comes from, how to enter it',
        blocks: [
          { p: 'You do not need to prepare any data. Everything in this table is built in:' },
          { table: {
            head: ['Data', 'Used for', 'Source and licence'],
            rows: [
              ['Earthquake catalogue', 'Earthquake points, real-earthquake scenarios, fault activity', 'EMSC-CSEM, CC BY 4.0 (Europe M ≥ 4.5 since 1998; smaller events in the case-study areas)'],
              ['Active faults', 'Fault layers, distances, fault scenarios', 'EFSM20 (Europe), QAFI (Iberia), NOAFaults (Greece)'],
              ['Towns', 'Affected-town list', 'GeoNames (over 1,000 inhabitants), CC BY 4.0'],
              ['Population grid', 'Population per intensity class', 'GHS-POP R2023A 2020, European Commission JRC, CC BY 4.0'],
              ['Felt reports', 'Norcia "Model vs observed"', 'EMSC-CSEM, CC BY 4.0'],
              ['Intensity equation', 'Predicted intensity', 'Allen, Wald & Worden (2012)'],
              ['Basemap', 'Map background', 'Esri World Light Gray Canvas']
            ]
          } },
          { h: 'How to enter a real earthquake' },
          { ol: [
            'A recent earthquake (recommended): open the "Scenario" page without a scenario selected; the panel shows "Latest earthquakes (EMSC real-time)". While the page is open, new earthquakes appear automatically through the EMSC live feed and a notification pops up. Click a row to create the scenario.',
            'A historical earthquake in the local catalogue: click it on the site-check or fault-activity map and choose "Generate scenario from this earthquake".',
            'An earthquake from another source (e.g. a USGS or national bulletin): open the 12-hour checklist form, choose type "Manual input" and enter coordinates, magnitude, depth and origin time (UTC). After generating the checklist, click "Open in scenario page" to see the intensity map, then make a map under "Thematic maps".'
          ] },
          { h: 'Where the real-time data comes from' },
          { ul: [
            'List: the page queries the EMSC event service directly, for the last 7, 30 or 90 days and a minimum magnitude of M 4.0, 4.5 or 5.0. Only Europe and its surroundings are listed (the area covered by the town and population data).',
            'Feed: the page subscribes to the EMSC real-time service over WebSocket; new earthquakes usually arrive within minutes. A green dot means the feed is connected.',
            'Rapid parameters are revised: the scenario page shows the "EMSC update" time, and "Refresh parameters" loads the latest values and recomputes the results.',
            'The selected earthquake\'s parameters are stored in the URL, so reloading or sharing the link gives the same result even if the live service is unavailable.'
          ] },
          { h: 'Catalogue: snapshot plus real-time update' },
          { p: 'The European catalogue (M ≥ 4.5) used by the map layers, site check and fault activity is a pre-processed snapshot. When a page opens, the system asks EMSC for earthquakes after the snapshot and includes them in maps and statistics. A green bar states "snapshot to <date>, plus N later events".' },
          { p: 'Click "Snapshot only" on that bar to add cat=snapshot to the URL: all statistics then use the snapshot only, and the same link always gives the same result. Use this for reports or links that others should be able to check. The detailed case-study catalogues are always snapshots.' },
          { note: 'No file upload is needed or supported.' },
          { note: 'Magnitudes in EMSC bulletins are not always moment magnitude Mw (they may be mb or ML); the system treats them as Mw. Parameters may also be revised in the first hours after an earthquake.' }
        ]
      },
      {
        id: 'read', title: '6. How to read the results',
        blocks: [
          { h: 'Intensity (MMI)' },
          { ul: [
            'Intensity is shown in Roman numerals: V moderate, VI strong, VII very strong, VIII severe, IX and above violent. Colours follow the USGS ShakeMap legend.',
            'The equation is valid for Mw 5.0–7.9 and distances up to 300 km; outside this range nothing is computed.'
          ] },
          { h: 'Uncertainty (±1σ)' },
          { p: '"7.6 ± 1.1" means that the actual intensity has about a two-in-three chance of lying between 6.5 and 8.7. Site amplification (soft soil, basins) is not included, so some places may be clearly higher.' },
          { h: 'Intensity table' },
          { ul: [
            'Area: the area of the intensity class.',
            'Towns: the number of GeoNames towns with over 1,000 inhabitants.',
            'Population: the total from the GHS-POP 2020 grid; hover over a number to see the sum of town populations for comparison.'
          ] },
          { h: 'Affected towns' },
          { p: 'Sorted from highest predicted intensity, with population, distance from the epicentre and MMI ± 1σ.' },
          { h: 'Checklist' },
          { p: 'Each item is triggered by a rule, for example:' },
          { ul: [
            'Maximum intensity ≥ VII: check critical facilities.',
            'More than 10,000 people at VI or higher: assess shelter needs.',
            'An active fault near the epicentre: watch for aftershocks.'
          ] },
          { p: 'The wording is a generic example, not an official plan of any authority.' },
          { h: 'Model vs observed' },
          { ul: [
            'Grey points: single felt reports.',
            'Orange points: averages per distance bin; larger points mean more reports.',
            'Blue line: model prediction; light-blue band: ±1σ.'
          ] },
          { p: 'Felt reports use the EMS-98 scale, while the model predicts MMI. They are broadly comparable at moderate intensities but are not the same scale.' },
          { h: 'Maps' },
          { p: 'Read the subtitle first (scenario, model, maximum intensity), then the legend and the sources below the map. The scale bar is valid at the centre of the map.' }
        ]
      },
      {
        id: 'limits', title: '7. Limitations',
        blocks: [
          { ul: [
            'The intensity equation ignores site amplification; fault scenarios approximate the rupture by the fault trace.',
            'The population grid has 5 km cells, so totals near class boundaries are approximate.',
            'Real-time additions and the live list are EMSC rapid solutions that may be revised; "Snapshot only" gives reproducible results. An earthquake near a fault did not necessarily occur on it.',
            'The checklist is a generic example and must not be used for real emergency decisions.'
          ] },
          { links: [{ label: 'Data sources, methods and limitations (full version)', route: '/dataSources' }] }
        ]
      }
    ]
  },

  de: {
    title: 'Benutzerhandbuch',
    lead: 'Dieses Handbuch erklärt, was Urban Active Fault DB — Demo kann, welche Daten verwendet werden, wie ein reales Erdbeben eingegeben wird und wie die Ergebnisse zu lesen sind.',
    print: 'Drucken / als PDF speichern',
    toc: 'Inhalt',
    sections: [
      {
        id: 'about', title: '1. Worum es geht',
        blocks: [
          { p: 'Ein Demosystem zu aktiven Störungen in Städten und zur Erdbebenbewältigung. Es ist aus einem früheren städtischen Informationssystem für aktive Störungen entstanden: Die Originaldaten wurden durch offene europäische Daten ersetzt, die Oberfläche gibt es auf Deutsch, Englisch und Chinesisch.' },
          { p: 'Es beantwortet vier Fragen:' },
          { ul: [
            'Wie weit ist ein Ort von einer bekannten aktiven Störung entfernt, und wie viele Erdbeben gab es in der Nähe?',
            'An welchen Störungen gab es in letzter Zeit Erdbeben?',
            'Wo wären bei einem bestimmten Erdbeben die Erschütterungen am stärksten, und wie viele Orte und Menschen wären betroffen?',
            'Was ist in den ersten 12 Stunden zu tun, und wie werden die Ergebnisse zu ordentlichen Karten?'
          ] },
          { ul: [
            'Nutzung im Browser (Chrome, Edge, Firefox), ohne Anmeldung oder Installation.',
            'Die Sprache wird oben rechts umgeschaltet.',
            'Der Zustand jeder Seite steht in ihrer Adresse: Wer den Link öffnet, sieht dasselbe Ergebnis.'
          ] },
          { note: 'Demo auf Basis öffentlicher Daten, nur zu Demonstrations- und Schulungszwecken; kein Ersatz für eine fachliche Erdbebengefährdungsanalyse oder amtliche Notfallinformationen.' }
        ]
      },
      {
        id: 'quick', title: '2. In fünf Minuten',
        blocks: [
          { p: 'Der gesamte Ablauf am Beispiel des Erdbebens von Norcia (Italien), M6,5, am 30. Oktober 2016:' },
          { ol: [
            'Auf der Startseite Karte 3 „Erdbebenszenario & Auswirkungsabschätzung“ öffnen und das Beispiel „Reales Erdbeben: Norcia 30.10.2016, M6,5“ wählen (oder den Link unten nutzen).',
            'Links die Intensitätstabelle und die Liste der betroffenen Orte ansehen. Ein Klick auf eine Zeile zoomt die Karte auf den Ort.',
            'Unter „Modell vs. Beobachtung“ auf „Vergleich anzeigen“ klicken, um die vorhergesagten Intensitäten mit Fühlbarkeitsmeldungen zu vergleichen.',
            '„12-Stunden-Checkliste erstellen“ klicken. Das Formular ist ausgefüllt; prüfen und „Checkliste erstellen“ klicken.',
            'Zurück auf der Startseite Karte 5 „Thematische Karten“ öffnen, „Erdbebenauswirkung“ wählen, „Karte erstellen“ klicken und in der Vorschau „PNG (300 dpi)“ oder „PDF (A4)“ herunterladen.'
          ] },
          { links: [{ label: 'Szenario Norcia öffnen', route: NORCIA }, { label: 'Störungsszenario ITCF00Q öffnen', route: ITCF }] }
        ]
      },
      {
        id: 'modules', title: '3. Module',
        blocks: [
          { h: 'Standortcheck' },
          { p: 'Adresse, Ort oder „Breite, Länge“ eingeben oder in die Karte klicken. Angezeigt werden die nächste bekannte aktive Störung mit Entfernung, weitere Störungen in der Nähe und die Zahl der Erdbeben im Umkreis von 50 km (stärkstes und jüngstes). Ein Klick auf ein Erdbeben in der Karte erzeugt daraus ein Szenario.' },
          { h: 'Störungsaktivität' },
          { p: 'Ordnet jede EFSM20-Störung nach der Zahl der Erdbeben mit M ≥ 4,5 innerhalb von 10, 20 oder 30 km um ihre Spur. Ein Klick auf eine Störung zeigt die Erdbeben pro Jahr oder „Erdbeben an dieser Störung simulieren“.' },
          { h: 'Karte der Störungen & Erdbeben' },
          { p: 'Alle Ebenen und vier Fallstudiengebiete: Wiener Becken, Mittelitalien (Sequenz 2016–17), Golf von Korinth, Murcia.' },
          { h: 'Erdbebenszenario & Auswirkungsabschätzung' },
          { p: 'Ein Szenario kann aus drei Quellen stammen:' },
          { ul: [
            'Ein reales Erdbeben aus dem EMSC-Katalog oder eine EMSC-Schnellbestimmung aus der Liste „Aktuelle Erdbeben“.',
            'Ein Störungsszenario: ein angenommenes Erdbeben an einer gewählten Störung.',
            'Manuelle Eingabe: Sie geben die Parameter selbst ein.'
          ] },
          { p: 'Die Seite zeigt:' },
          { ul: [
            'Eine Karte der vorhergesagten Intensität.',
            'Eine Intensitätstabelle mit Fläche, Zahl der Orte und Bevölkerung je Klasse.',
            'Eine Liste der betroffenen Orte.',
            'Einen Hinweis zur Unsicherheit.'
          ] },
          { p: 'Magnitude und Tiefe lassen sich ändern, die Ergebnisse werden sofort neu berechnet. Für Norcia gibt es zusätzlich den Vergleich „Modell vs. Beobachtung“.' },
          { h: '12-Stunden-Checkliste' },
          { p: 'Formularfelder: Name des Erdbebens, Typ, Koordinaten, Magnitude, Tiefe, Herdzeit, Bezugsort und Dämpfungsmodell.' },
          { p: 'Die Checkliste:' },
          { ul: [
            'Ist in vier Zeitfenster gegliedert: 0–1, 1–3, 3–6 und 6–12 Stunden.',
            'Gibt für jeden Punkt die Zeit in UTC und in Ortszeit an.',
            'Lässt sich als Markdown exportieren oder drucken und als PDF speichern.',
            '„Im Szenario öffnen“ zeigt die Intensitätskarte für dasselbe Erdbeben.'
          ] },
          { h: 'Thematische Karten' },
          { p: 'Macht aus einem Ergebnis eine Karte im A4-Querformat mit 300 dpi, exportiert als PNG oder PDF. Es gibt drei Kartentypen:' },
          { ul: [
            'Aktive Störungen: das Ergebnis des Standortchecks.',
            'Erdbebenauswirkung: das aktuelle Szenario.',
            'Störungsaktivität: Störungen nach der Zahl der Erdbeben in der Nähe eingefärbt.'
          ] },
          { p: 'Sie können den Ausschnitt wählen (aktuelle Ansicht, Inhalt oder ein aufgezogenes Rechteck), Titel und Organisation festlegen und eine Übersichtskarte einfügen.' },
          { h: 'Datenquellen' },
          { p: 'Alle Datensätze mit Lizenz und Quellenangabe, die Methoden und die Grenzen.' }
        ]
      },
      {
        id: 'maps', title: '4. Wozu thematische Karten?',
        blocks: [
          { p: 'Eine Webkarte verändert sich bei jeder Bedienung und eignet sich nicht zum Archivieren oder für einen Bericht. Eine thematische Karte hält ein Ergebnis als vollständige, druckbare Karte fest:' },
          { ul: [
            'Abbildungen für Berichte: Gutachten, Projektergebnisse und Schulungsunterlagen.',
            'Lagebesprechungen: ausgedruckt oder in Folien, für Menschen, die das System nicht nutzen (Entscheidungsträger, Einsatzkräfte, Öffentlichkeit).',
            'Archivierung und Vergleich: Karten desselben Gebiets für verschiedene Szenarien oder Zeitpunkte nebeneinander.'
          ] },
          { p: 'Jede Karte enthält:' },
          { ul: [
            'Titel und Untertitel',
            'Legende',
            'Maßstabsleiste',
            'Nordpfeil',
            'Gradnetzbeschriftung und Koordinatenbezugssystem',
            'Übersichtskarte',
            'Datenquellen und Lizenzen',
            'Haftungsausschluss',
            'Organisation und Datum'
          ] },
          { p: 'Das sind die Elemente, die eine formale Karte üblicherweise enthalten muss. Im ursprünglichen System hat das Modul für thematische Kartierung solche Karten erstellt.' }
        ]
      },
      {
        id: 'data', title: '5. Daten: was nötig ist, woher sie kommen, wie man sie eingibt',
        blocks: [
          { p: 'Sie müssen keine Daten vorbereiten. Alle Daten in dieser Tabelle sind bereits enthalten:' },
          { table: {
            head: ['Daten', 'Verwendung', 'Quelle und Lizenz'],
            rows: [
              ['Erdbebenkatalog', 'Erdbebenpunkte, Szenarien realer Erdbeben, Störungsaktivität', 'EMSC-CSEM, CC BY 4.0 (Europa M ≥ 4,5 seit 1998; kleinere Ereignisse in den Fallstudiengebieten)'],
              ['Aktive Störungen', 'Störungsebenen, Entfernungen, Störungsszenarien', 'EFSM20 (Europa), QAFI (Iberische Halbinsel), NOAFaults (Griechenland)'],
              ['Orte', 'Liste der betroffenen Orte', 'GeoNames (über 1.000 Einwohner), CC BY 4.0'],
              ['Bevölkerungsraster', 'Bevölkerung je Intensitätsklasse', 'GHS-POP R2023A 2020, Europäische Kommission JRC, CC BY 4.0'],
              ['Fühlbarkeitsmeldungen', '„Modell vs. Beobachtung“ für Norcia', 'EMSC-CSEM, CC BY 4.0'],
              ['Intensitätsgleichung', 'Vorhergesagte Intensität', 'Allen, Wald & Worden (2012)'],
              ['Grundkarte', 'Kartenhintergrund', 'Esri World Light Gray Canvas']
            ]
          } },
          { h: 'Ein reales Erdbeben eingeben' },
          { ol: [
            'Ein aktuelles Erdbeben (empfohlen): die Seite „Szenario“ ohne gewähltes Szenario öffnen; im Seitenbereich steht die Liste „Aktuelle Erdbeben (EMSC-Echtzeit)“. Solange die Seite offen ist, erscheinen neue Erdbeben automatisch über den EMSC-Echtzeitdienst, mit einem Hinweis. Ein Klick auf eine Zeile erstellt das Szenario.',
            'Ein historisches Erdbeben im lokalen Katalog: in der Karte von Standortcheck oder Störungsaktivität anklicken und „Szenario aus diesem Erdbeben erstellen“ wählen.',
            'Ein Erdbeben aus einer anderen Quelle (z. B. USGS oder nationaler Erdbebendienst): das Formular der 12-Stunden-Checkliste öffnen, als Typ „Manuelle Eingabe“ wählen und Koordinaten, Magnitude, Tiefe und Herdzeit (UTC) eintragen. Nach dem Erstellen der Checkliste „Im Szenario öffnen“ klicken, um die Intensitätskarte zu sehen, und dann unter „Thematische Karten“ eine Karte erstellen.'
          ] },
          { h: 'Woher die Echtzeitdaten kommen' },
          { ul: [
            'Liste: Die Seite fragt den EMSC-Ereignisdienst direkt ab, für die letzten 7, 30 oder 90 Tage und eine Mindestmagnitude von M 4,0, 4,5 oder 5,0. Gezeigt werden nur Europa und Umgebung (das Gebiet der Orts- und Bevölkerungsdaten).',
            'Meldungen: Die Seite abonniert den EMSC-Echtzeitdienst per WebSocket; neue Erdbeben kommen meist innerhalb weniger Minuten an. Ein grüner Punkt zeigt die Verbindung an.',
            'Schnellparameter werden überarbeitet: Die Szenarioseite zeigt den „EMSC-Stand“; „Parameter aktualisieren“ lädt die neuesten Werte und berechnet neu.',
            'Die Parameter des gewählten Erdbebens stehen in der URL: Neuladen oder Teilen ergibt dasselbe Ergebnis, auch wenn der Echtzeitdienst nicht erreichbar ist.'
          ] },
          { h: 'Katalog: Datenstand plus Echtzeitergänzung' },
          { p: 'Der europäische Katalog (M ≥ 4,5) für Kartenebenen, Standortcheck und Störungsaktivität ist ein vorab aufbereiteter Datenstand. Beim Öffnen einer Seite fragt das System beim EMSC die Erdbeben nach diesem Stand ab und bezieht sie in Karten und Statistiken ein. Ein grüner Hinweis nennt „Datenstand bis <Datum>, dazu N spätere Ereignisse“.' },
          { p: 'Ein Klick auf „Nur Datenstand“ ergänzt die URL um cat=snapshot: Alle Statistiken verwenden dann nur den Datenstand, und derselbe Link liefert immer dasselbe Ergebnis. Das empfiehlt sich für Berichte oder Links, die andere nachprüfen sollen. Die detaillierten Kataloge der Fallstudiengebiete sind immer ein Datenstand.' },
          { note: 'Ein Hochladen von Dateien ist weder nötig noch vorgesehen.' },
          { note: 'Magnituden in EMSC-Meldungen sind nicht immer Momentmagnituden Mw (auch mb oder ML möglich); das System behandelt sie als Mw. In den ersten Stunden nach einem Beben können sich die Parameter noch ändern.' }
        ]
      },
      {
        id: 'read', title: '6. Ergebnisse lesen',
        blocks: [
          { h: 'Intensität (MMI)' },
          { ul: [
            'Die Intensität wird in römischen Ziffern angegeben: V mäßig, VI stark, VII sehr stark, VIII schwer, IX und mehr heftig. Die Farben folgen der Legende von USGS ShakeMap.',
            'Die Gleichung gilt für Mw 5,0–7,9 und Entfernungen bis 300 km; außerhalb wird nichts berechnet.'
          ] },
          { h: 'Unsicherheit (±1σ)' },
          { p: '„7,6 ± 1,1“ bedeutet: Die tatsächliche Intensität liegt mit etwa zwei Dritteln Wahrscheinlichkeit zwischen 6,5 und 8,7. Standorteffekte (weiche Böden, Becken) sind nicht berücksichtigt, einzelne Orte können deutlich höher liegen.' },
          { h: 'Intensitätstabelle' },
          { ul: [
            'Fläche: die Fläche der Intensitätsklasse.',
            'Orte: die Zahl der GeoNames-Orte mit über 1.000 Einwohnern.',
            'Bevölkerung: die Summe aus dem GHS-POP-Raster 2020; beim Darüberfahren erscheint zum Vergleich die Summe der Einwohnerzahlen der Orte.'
          ] },
          { h: 'Betroffene Orte' },
          { p: 'Nach vorhergesagter Intensität absteigend sortiert, mit Einwohnerzahl, Entfernung zum Epizentrum und MMI ± 1σ.' },
          { h: 'Checkliste' },
          { p: 'Jeder Punkt wird durch eine Regel ausgelöst, zum Beispiel:' },
          { ul: [
            'Höchste Intensität ≥ VII: kritische Einrichtungen prüfen.',
            'Mehr als 10.000 Menschen ab Intensität VI: Bedarf an Notunterkünften prüfen.',
            'Eine aktive Störung nahe dem Epizentrum: auf Nachbeben achten.'
          ] },
          { p: 'Die Formulierungen sind allgemeine Beispiele, kein amtlicher Plan einer Behörde.' },
          { h: 'Modell vs. Beobachtung' },
          { ul: [
            'Graue Punkte: einzelne Fühlbarkeitsmeldungen.',
            'Orange Punkte: Mittelwerte je Entfernungsklasse; größere Punkte bedeuten mehr Meldungen.',
            'Blaue Linie: Modellvorhersage; hellblaues Band: ±1σ.'
          ] },
          { p: 'Die Meldungen verwenden die EMS-98-Skala, das Modell sagt MMI vorher. Beide sind bei mittleren Intensitäten grob vergleichbar, aber nicht dieselbe Skala.' },
          { h: 'Karten' },
          { p: 'Zuerst den Untertitel lesen (Szenario, Modell, höchste Intensität), dann die Legende und die Quellen unter der Karte. Die Maßstabsleiste gilt für die Kartenmitte.' }
        ]
      },
      {
        id: 'limits', title: '7. Grenzen',
        blocks: [
          { ul: [
            'Die Intensitätsgleichung berücksichtigt keine Standorteffekte; Störungsszenarien nähern den Bruch durch die Störungsspur an.',
            'Das Bevölkerungsraster hat 5-km-Zellen, Summen nahe den Klassengrenzen sind daher nur näherungsweise.',
            'Echtzeitergänzungen und die Echtzeitliste sind EMSC-Schnellbestimmungen, die sich ändern können; „Nur Datenstand“ liefert reproduzierbare Ergebnisse. Ein Erdbeben nahe einer Störung muss nicht an ihr stattgefunden haben.',
            'Die Checkliste ist ein allgemeines Beispiel und darf nicht für echte Einsatzentscheidungen verwendet werden.'
          ] },
          { links: [{ label: 'Datenquellen, Methoden und Grenzen (vollständig)', route: '/dataSources' }] }
        ]
      }
    ]
  }
}
