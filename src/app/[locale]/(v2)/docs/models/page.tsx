import { initLocale, type LocalizedPageProps } from "@/i18n/static-locale";
import type { Metadata } from "next";
import Link from "@/components/LocalizedLink";
import { DocsPage, Heading } from "@/components/v2/docs";
import { Figure, Notice } from "@/components/v2/ui";
import { getLocale } from "@/i18n/v2/server";
import { docScreenshot } from "@/lib/v2/doc-screenshot";
import { docPageMetadata } from "@/lib/v2/doc-meta";

export async function generateMetadata({ params }: LocalizedPageProps): Promise<Metadata> {
  await initLocale(params);
  return docPageMetadata("/docs/models");
}

const TOC = [
  { id: "two", label: "两个层面" },
  { id: "discover", label: "模型发现" },
  { id: "client-catalog", label: "Codex 模型目录" },
  { id: "alias", label: "模型别名" },
  { id: "auto-model", label: "自动选模" },
  { id: "price", label: "价格从哪来" },
  { id: "manual", label: "手动与关联定价" },
  { id: "unpriced", label: "没有价格会怎样" },
];

export default async function Models({ params }: LocalizedPageProps) {
  await initLocale(params);
  const locale = await getLocale();

  return (
    <DocsPage
      path="/docs/models"
      title="模型管理"
      lede="让客户端用自己习惯的模型名，并知道成本估算的价格是从哪来的。"
      toc={TOC}
    >
      <Heading id="two">两个层面</Heading>
      <p>模型这件事分在两个地方，别搞混：</p>
      <ul>
        <li>
          <strong>分组的模型标签页</strong>——决定<strong>这个分组对外开放哪些模型</strong>。
          只有列在这里的模型才能被请求到
        </li>
        <li>
          <strong>模型页</strong>——全局的模型价格、规格与客户端目录，影响成本估算和 Codex 展示
        </li>
      </ul>
      <p>
        日常配置主要在分组里做，见 <Link href="/docs/groups">分组与渠道</Link>。
        这一页分别说明分组里的模型与别名，以及全局价格和客户端目录。
      </p>

      <Heading id="discover">模型发现</Heading>
      <p>
        不用手敲模型名——分组的模型标签页里可以<strong>从上游拉取模型列表</strong>，
        勾选需要的即可。
      </p>
      <p>
        发现结果取决于上游返回什么。有些服务商的列表包含大量你用不到的模型，
        <strong>建议只勾选实际会用的</strong>：范围小一点，
        既避免应用误用贵模型，出问题时也更好排查。
      </p>
      <p>
        上游没有列出但确实可用的模型，可以<strong>手工添加</strong>。
      </p>
      <p>Claude、Codex、Antigravity、Grok 订阅渠道会在启动时及每 3 小时在线刷新模型目录；下载或校验失败时保留当前目录，首次启动以内置目录兜底。目录下载使用环境变量代理，不受分组或全局出站代理设置影响；刷新不会修改分组中已保存的模型。</p>

      <Figure
        src={docScreenshot(locale, "mdl-01-discover.png")}
        alt="分组模型页打开获取上游模型列表抽屉，可搜索并勾选尚未添加的模型"
        width={2880}
        height={1440}
        caption="FIG. 1 — 模型发现"
        note="从上游拉取"
      >
        拉取结果按上游返回，勾选后才对外开放。
      </Figure>

      <Notice label="快速同步" tone="blue">
        模型发现抽屉里可以按上游结果<strong>完全同步</strong>、<strong>仅添加</strong>或
        <strong>清理</strong>当前列表。同步只比较上游发现结果，不把价格目录当作上游模型；
        保留下来的模型会保留别名，确认后直接保存。
      </Notice>

      <Heading id="client-catalog">Codex 模型目录</Heading>
      <p>用管理员身份进入「模型 → 客户端模型目录」，Modern 和 Classic 都提供此入口。候选来自具有 Responses 生成路由的对外模型名，包括别名和可用的自动模型。</p>
      <ol>
        <li>点击「添加模型」选择要展示的候选。默认仅加入 gpt- 开头的模型（排除 gpt-image 和 gpt-image-*），按版本从新到旧排列；其他候选需手动添加。</li>
        <li>拖动或使用上下移动调整顺序，展开模型资料可修改显示名称、说明、上下文窗口、自动压缩阈值、思考等级及默认等级、输入类型和 Fast／Ultrafast 展示。</li>
        <li>默认思考等级须从已选的常规等级中选择，不能选 Ultra 或 Persistent。仅当模型模板支持且 Codex 客户端版本可识别并达到 0.177.0 时，目录才会展示已启用的 Persistent。输入类型须包含文本。确认后点击「保存所有更改」，目录和资料会一起保存。</li>
      </ol>
      <p>「恢复默认目录」只恢复选模与顺序，保留已编辑的模型资料；资料可单独恢复默认属性。修改后都需要保存。</p>
      <Notice label="容量与权限" tone="amber">
        目录响应最多 1 MiB。预览按全部权限计算，实际客户端还会按访问密钥的分组、协议和模型过滤；超过容量时只返回按顺序能装下的完整前缀，可减少模型或把常用模型移到前面。
      </Notice>
      <p>移出目录只影响 Codex 展示，不影响模型调用和访问密钥权限。模型资料应按上游实际能力填写；修改规格或展示加速档位不会让上游获得原本不支持的能力。</p>

      <Heading id="alias">模型别名</Heading>
      <p>
        别名在<strong>分组的「模型与别名」标签页</strong>中配置，解决一个很实际的问题：
        <strong>客户端请求的名字，
        和上游实际的模型名对不上</strong>。
      </p>
      <p>典型场景：</p>
      <ul>
        <li>
          <strong>换供应商不改代码</strong>——应用一直请求同一个名字，
          你在网关这边把它指向不同的上游模型
        </li>
        <li>
          <strong>统一命名</strong>——不同服务商对同一个模型的命名各不相同，
          用别名归一
        </li>
        <li>
          <strong>版本收敛</strong>——把带日期后缀的具体版本，
          映射成一个稳定的名字
        </li>
      </ul>

      <Figure
        src={docScreenshot(locale, "mdl-02-alias.png")}
        alt="分组的模型与别名表格，模型 ID 旁可直接编辑对外别名"
        width={2880}
        height={1440}
        caption="FIG. 2 — 模型别名"
        note="模型 ID → 对外别名"
      >
        应用请求别名，网关转发时换成实际的模型名。
      </Figure>

      <p>同一分组中，多个不同上游模型可以使用同一个对外别名。网关先按权重选择凭据，再轮流选择该凭据当前可用的同名模型；增加模型数量不会额外增加凭据的流量份额。向量模型不要混用：同一客户端模型名应始终对应同一种 Embedding 模型。</p>
      <p>使用 Anthropic advisor 工具时，tools[].model 填写上游模型 ID。所选分组必须提供该模型，其对外名称也须通过访问密钥的模型过滤，否则返回 400 advisor_model_unavailable；此类请求只走原生路由。</p>

      <Heading id="auto-model">自动选模</Heading>
      <p>在「设置 → 实验功能」中配置决策模型，再启用自动模型。可使用 Jev、支持 Decisions 的 OpenRouter 或 Gemini 分组中的决策模型。为自动模型填写对外名称、各档预设的适用描述和目标模型，并指定决策失败时使用的回退预设。</p>
      <p>自动选模默认关闭。决策失败时使用配置的回退预设，但候选和回退模型仍必须符合访问密钥权限；它不会替应用开放原本无权使用的模型。决策模型调用可能增加延迟和费用，日志会显示选择结果与决策成本。</p>

      <Heading id="price">价格从哪来</Heading>
      <p>
        成本估算需要模型价格。价格支持三种维护方式：
      </p>
      <ul>
        <li>
          <strong>自动同步</strong>——从公开的模型价格数据源
          （<a href="https://models.dev" target="_blank" rel="noopener noreferrer">models.dev</a>）
          获取，覆盖常见模型
        </li>
        <li>
          <strong>手动录入</strong>——数据源没有的、或者你有专属价格的，自己填
        </li>
        <li>
          <strong>关联模型</strong>——跟随其他模型的价格，来源更新时自动生效
        </li>
      </ul>
      <p>目录暂不可用或未匹配到新价格时，已有有效价格会保留。</p>
      <p>
        自动同步可以在设置里关闭，见 <Link href="/docs/settings">运行时设置</Link>。
        关掉之后价格完全由你维护。
      </p>
      <p>价格按 token 类型分别定义，这也是成本估算能算准的前提：</p>
      <ul>
        <li>
          <strong>输入</strong> / <strong>输出</strong>——最基本的两项
        </li>
        <li>
          <strong>缓存读取</strong>——通常远低于普通输入价
        </li>
        <li>
          <strong>缓存写入</strong>——部分服务商单独计费
        </li>
      </ul>
      <p>
        部分模型还支持<strong>按上下文长度分档计价</strong>——
        超过某个长度后单价更高，这种阶梯价也能配。
      </p>
      <p>Anthropic usage.iterations 中的 advisor 调用按同渠道 advisor 模型的价格分别计费，每次调用按自己的输入量选择上下文价格档；费用合入请求总成本和访问密钥限额，不沿用主模型价格。</p>

      <Heading id="manual">手动与关联定价</Heading>
      <p>
        自动同步来的价格可以被<strong>手动覆盖</strong>。改过之后那条会标记为手动维护，
        后续自动同步<strong>不会覆盖掉你的修改</strong>。
      </p>
      <p>
        想恢复成自动同步的值，用重置即可。
      </p>
      <p>在模型页打开「价格设置」，选择「手动」或「关联」。批量定价一次最多应用到 100 个模型，保存时覆盖目标的完整价格，包括基础价、上下文阶梯和模式价格；任一目标校验失败时整批不生效。</p>
      <p>手动模式可先从参考模型复制价格，保存后独立维护；关联模式持续跟随来源。两种方式复用的都是倍率前单价，分组和访问密钥倍率仍分别生效。</p>
      <p>关联来源须是已在分组中使用且已定价的模型，不能关联自身或形成循环。仍有模型关联时，不能删除来源价格或将来源模型从所有分组移除；先更换关联或改为手动价格。</p>
      <Notice label="什么时候需要手动改" tone="blue">
        你有企业协议价、走的是中转服务有自己的定价、
        或者用了公开数据源没收录的模型——这几种情况下自动同步的价格不准，
        手动填一次更靠谱。
      </Notice>
      <p>
        分组设置和访问密钥编辑页都可设置价格倍率，默认均为 1。
        最终费用 = 原计价费用 × 分组倍率 × 访问密钥倍率；
        请求日志、用量统计和成本限额统一使用最终费用，倍率修改不回算历史。
      </p>

      <Heading id="unpriced">没有价格会怎样</Heading>
      <Notice label="不影响请求" tone="blue">
        <b>没有价格数据不会导致请求失败。</b>模型照常可用，
        只是这部分用量<b>不计入成本估算</b>——
        监控页的「成本未定价」指标会把它统计出来。
      </Notice>
      <p>
        所以如果你发现成本估算明显偏低，先去{" "}
        <Link href="/docs/monitor">监控与排障</Link> 看数据完整度那一块：
        「成本未定价」数字大，说明有模型缺价格，补上即可。
      </p>
      <p>
        另外提醒一点：<strong>价格变更不回算历史数据</strong>。
        今天补的价格只影响之后的统计，之前那些请求仍然是未计价状态。
      </p>
    </DocsPage>
  );
}
