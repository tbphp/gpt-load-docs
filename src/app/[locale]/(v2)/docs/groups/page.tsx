import { initLocale, type LocalizedPageProps } from "@/i18n/static-locale";
import type { Metadata } from "next";
import { docPageMetadata } from "@/lib/v2/doc-meta";
import Link from "@/components/LocalizedLink";
import { DocsPage, Heading } from "@/components/v2/docs";
import { CodeBlock, Figure, Notice } from "@/components/v2/ui";
import { getLocale } from "@/i18n/v2/server";
import { docScreenshot } from "@/lib/v2/doc-screenshot";

export async function generateMetadata({ params }: LocalizedPageProps): Promise<Metadata> {
  await initLocale(params);
  return docPageMetadata("/docs/groups");
}

const TOC = [
  { id: "what", label: "分组是什么" },
  { id: "channels", label: "40 个内置渠道" },
  { id: "create", label: "建一个分组" },
  { id: "params", label: "渠道参数" },
  { id: "creds", label: "管理凭据池" },
  { id: "models", label: "开放哪些模型" },
  { id: "policy", label: "运行策略" },
  { id: "custom", label: "自定义渠道" },
  { id: "split", label: "什么时候该拆分组" },
];

const CHANNELS = [
  { g: "官方 API", c: "var(--cat-1)", items: "OpenAI · Anthropic · Gemini · xAI", cred: "API 密钥" },
  { g: "云平台", c: "var(--cat-2)", items: "Azure OpenAI · AWS Bedrock · Google Vertex AI", cred: "平台凭据（AK/SK 或服务账号）" },
  {
    g: "模型服务",
    c: "var(--cat-3)",
    items: "DeepSeek · Moonshot AI · SiliconFlow · 智谱 AI · 阿里云 · 火山引擎 · OpenRouter · Cline · Groq · Jev · Cerebras · Mistral · Nebius · Parasail · Wafer · Hugging Face · Cohere · OpenCode Go · OpenCode Zen",
    cred: "API 密钥",
  },
  { g: "订阅账号", c: "var(--cat-4)", items: "Codex · Claude · Antigravity · Grok · Muse Code · Devin", cred: "OAuth 授权" },
  { g: "网关与兼容", c: "var(--blue)", items: "GPT-Load · New API · CLIProxyAPI · Sub2API · Modelflare · Modelink · Fenno.ai · OpenAI Compatible", cred: "API 密钥 + 网关根地址" },
];

export default async function Groups({ params }: LocalizedPageProps) {
  await initLocale(params);
  const locale = await getLocale();

  return (
    <DocsPage
      path="/docs/groups"
      title="分组与渠道"
      lede="分组是对接上游的全部配置：用哪个服务、拿哪些凭据、开放哪些模型、按什么策略跑。"
      toc={TOC}
    >
      <Heading id="what">分组是什么</Heading>
      <p>
        一个分组对应<strong>一个上游服务</strong>，里面装着一池凭据。
        网关收到请求后，在这池凭据里挑一个可用的发出去；某个凭据限流或失效，
        会自动避开它用别的，不需要你介入。
      </p>
      <p>
        分组和访问密钥的分工见 <Link href="/docs/concepts">核心概念</Link>。
        简单说：<strong>分组朝上游，访问密钥朝应用</strong>。
      </p>

      <Heading id="channels">40 个内置渠道</Heading>
      <p>
        建分组时从这些里选一个。常用渠道直接显示为按钮，其余渠道收在「其他渠道」中。
        不同类别的凭据形态不一样：
      </p>

      <div className="tbl-wrap">
        <table className="tbl">
          <thead>
            <tr>
              <th style={{ width: "20%" }}>类别</th>
              <th style={{ width: "50%" }}>渠道</th>
              <th>凭据形态</th>
            </tr>
          </thead>
          <tbody>
            {CHANNELS.map((row) => (
              <tr key={row.g}>
                <td style={{ color: row.c }}>{row.g}</td>
                <td>{row.items}</td>
                <td>{row.cred}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p>
        每个渠道会声明自己<strong>能执行哪些协议和能力</strong>。
        网关在支持的能力之间做转换，但它不是万能翻译器——边界见{" "}
        <Link href="/docs/internals/protocols">协议与转换边界</Link>。
      </p>
      <p><Link href="/docs/reference/support-matrix">查看逐渠道支持矩阵 →</Link></p>

      <Heading id="create">建一个分组</Heading>
      <p>
        点<strong>分组 → 新建分组</strong>。
        要填的核心只有三样：渠道、凭据、模型。
      </p>

      <Figure
        src={docScreenshot(locale, "grp-01-list.png")}
        alt="分组列表，展示多个分组的状态、渠道、模型数量和凭据状态"
        width={2880}
        height={1440}
        caption="FIG. 1 — 分组列表"
        note="每个分组一个上游"
      >
        接几个上游就建几个分组。同一个服务商的多把密钥不用拆，放同一个分组里即可。
      </Figure>

      <Heading id="params">渠道参数</Heading>
      <p>已有 API Key 分组可在高级配置中切换到其他 API Key 渠道，无需重新导入凭据；订阅分组不支持这样切换。切换前确认目标渠道兼容现有凭据，并核对保留的自定义地址和模型配置。</p>
      <p>Modelink（七牛云）和 Fenno.ai 分组都使用 API 密钥。Modelink 默认连接 https://api.qnaigc.com，也可选择 https://api.modelink.ai。Fenno.ai 默认连接 https://api.fenno.ai。网关会按协议补全路径。</p>
      <p>选定渠道后，表单会出现这个渠道特有的参数。常见的几种：</p>
      <ul>
        <li>
          <strong>接口地址</strong>——官方渠道有默认值，用中转或自建服务时才需要改
        </li>
        <li>
          <strong>网关根地址</strong>——GPT-Load、New API、CLIProxyAPI、Sub2API 填根地址或部署前缀，
          不要附加 <code>/v1</code>、<code>/v1beta</code> 或查询参数
        </li>
        <li>
          <strong>区域</strong>——AWS Bedrock、Google Vertex AI 这类云平台要指定区域
        </li>
        <li>
          <strong>部署名</strong>——Azure OpenAI 的模型部署标识
        </li>
      </ul>
      <p>
        填错这些通常表现为请求全部失败。遇到时用{" "}
        <Link href="/docs/monitor">监控与排障</Link> 里的路由检查，
        能看出哪些分组进入候选，以及当前有多少可用凭据。
      </p>

      <Heading id="creds">管理凭据池</Heading>
      <p>
        凭据池是分组的核心。<strong>放几把密钥，网关就在几把之间轮转</strong>，
        单把出问题不会影响整体。
      </p>

      <Figure
        src={docScreenshot(locale, "grp-02-credentials.png")}
        alt="分组凭据页，展示多条凭据及可用、冷却和停用等状态统计"
        width={2880}
        height={1440}
        caption="FIG. 2 — 凭据池"
        note="多条凭据 · 不同状态"
      >
        顶部按状态分类统计。可用的参与轮转，冷却中的暂时跳过，拉黑的已被自动摘除。
      </Figure>

      <p>凭据可设置可选名称，便于在列表、日志和路由检查中识别；清空名称后恢复原有标识。名称仅用于展示，不修改密钥、账号身份、调度或健康状态。</p>
      <p>订阅账号默认遮罩显示，可在凭据详情中显式展开。遮罩只减少界面上的信息暴露，不会删除账号信息，也不代表管理 API 中的账号字段已被脱敏。</p>

      <p>凭据可以做这些操作：</p>
      <ul>
        <li>
          <strong>批量导入</strong>——在分组的凭据页打开导入面板，
          一次粘贴多把密钥，每行一个
        </li>
        <li>
          <strong>启用／停用</strong>——停用后不参与轮转，但保留在池子里
        </li>
        <li>
          <strong>单条权重</strong>——让某把密钥承担更多或更少流量
        </li>
        <li>
          <strong>测试连接</strong>——用这一条凭据发一次最小的真实上游请求，
          当场看它还能不能用
        </li>
        <li>
          <strong>查看真实值</strong>——凭据加密存储，需要时可以显式查看
        </li>
        <li>
          <strong>单独设代理</strong>——某把密钥需要走不同出口时用，见{" "}
          <Link href="/docs/advanced/proxy-and-headers">代理与请求头</Link>
        </li>
      </ul>

      <p>在 API Key 分组勾选多条凭据，点击「批量测试」，统一选择协议与模型；最多同时测试 10 条，可停止并重测失败或未完成项。离开分组会取消本轮测试。测试会发出真实请求，可能产生费用，不自动改变启停或拉黑状态。</p>
      <p>Classic 与 Modern 的单条、批量测试结果可显示上游 HTTP 状态、错误码、请求 ID 和可读诊断。详情会遮蔽敏感凭据，最多保留 4,096 个 Unicode 字符，超出时标记截断；不返回上游原始响应体或响应头。没有详情时，仍可查看分类原因。</p>

      <p>分组与单条凭据的代理从「代理」页维护的已启用代理中选择，也可选择继承或直连。同一代理可被多处引用；修改地址会影响这些引用，停用或删除后则回退到上一级配置，最终可能直连。</p>

      <p>API Key 分组还可在凭据页选择「全量操作 → 从文件导入」，一次选择多个 UTF-8 编码的 TXT、JSON 或 JSONL 文件，核对凭据数量后提交。每次最多 5,000 条凭据、32 MiB；文件内容仍须符合当前渠道的凭据格式。</p>

      <Figure
        src={docScreenshot(locale, "grp-05-import.png")}
        alt="导入渠道凭据的已有分组页，显示目标分组和多行 API 密钥输入区"
        width={2880}
        height={1440}
        caption="FIG. 3 — 批量导入"
        note="一行一个密钥"
      >
        重复的密钥会被自动识别并跳过，可以放心整段粘贴。
      </Figure>

      <Notice label="测试连接会真的花钱（一点点）" tone="amber">
        测试<b>发的是真实上游请求</b>，会产生少量费用。
        它<b>不改变调度或拉黑状态</b>，所以可以放心用来确认「这把密钥到底还有没有效」。
        <br />
        结果有三种：<b>测试通过</b>、<b>测试未通过</b>（会说明是密钥无效、
        上游限流还是模型不可用），以及<b>暂时无法判断</b>——
        最后这种通常是超时或该渠道不支持探测，不代表密钥有问题。
        <br />
        如果测的这把凭据当前正被拉黑，测试通过后会直接问你要不要恢复它，
        不用再去健康页操作一遍。
      </Notice>

      <Heading id="models">开放哪些模型</Heading>
      <p>
        分组要声明它对外提供哪些模型。可以从上游<strong>自动发现</strong>，
        也可以手工添加。
      </p>

      <Figure
        src={docScreenshot(locale, "grp-03-models.png")}
        alt="分组的模型与别名表格，展示模型 ID、对外别名和定价状态"
        width={2880}
        height={1440}
        caption="FIG. 4 — 模型与别名"
        note="发现 · 手工添加 · 别名"
      >
        只有列在这里的模型，才能通过这个分组被请求到。
      </Figure>

      <p>
        模型别名就在同一张表里配置；价格与成本估算见{" "}
        <Link href="/docs/models">模型管理</Link>。
      </p>

      <Heading id="policy">运行策略</Heading>
      <p>分组基础配置可设置优先级和权重；其他运行参数包括超时、拉黑阈值、会话亲和、出站代理与参数覆盖规则。</p>
      <p>优先级默认 0，可为负数；越大越优先。可将主用设为 100、备用设为 0，同层再按路由策略和权重分配流量。重试降层规则见 <Link href="/docs/internals/scheduling#retry">失败之后</Link>。</p>

      <Figure
        src={docScreenshot(locale, "grp-04-settings.png")}
        alt="分组设置页，展示权重、超时、重试及继承系统默认值的配置项"
        width={2880}
        height={1440}
        caption="FIG. 5 — 分组设置"
        note="覆盖系统级默认值"
      >
        支持继承的参数可启用覆盖，或恢复系统默认；保存后生效。
      </Figure>

      <p>
        各参数分别调什么、什么场景下该改，见{" "}
        <Link href="/docs/settings">运行时设置</Link>。
      </p>
      <p>「参数覆盖规则」按客户端协议和模型名匹配。match.model 区分大小写：gpt-6.2-sol 精确匹配，gpt-* 匹配前缀，*sol 匹配后缀，*sol* 匹配包含 sol 的名称。星号只能出现在首尾，各限一个。要匹配所有模型，省略 match.model。命中的规则依次执行，每条先删除指定 JSON 路径，再合并设置；后面的规则覆盖前面的值。 对象递归合并，直接设置数组值时整体替换，null 是普通值。</p>
      <p>对数组内的对象，可在 set 中用 * 逐项设置字段，在 remove 路径中用 * 逐项删除字段；只遍历已有元素，保留其他字段及数组顺序，不删除数组元素，也不支持数字索引。例如移除每条消息的 reasoning_content：</p>
      <CodeBlock caption="参数覆盖：逐项删除字段">{`[{"remove":["/messages/*/reasoning_content"]}]`}</CodeBlock>
      <p>
        参数覆盖适用于生成、语音合成、Embeddings、Rerank 和决策请求。决策规则按 decisions、gemini-decisions 或 openai-decisions 匹配。图片编辑、Token 统计、Responses 资源操作和探测不应用覆盖规则。根级 model、stream、store 和 previous_response_id 受保护。
      </p>
      <p>audio-speech 或未指定协议的规则还不能设置或删除根级 stream_format。旧规则仍可加载，但命中的语音请求会因参数覆盖不可用而失败，应先移除对该字段的设置或删除操作。</p>
      <p>OpenRouter 分组可在请求体或分组参数覆盖规则中设置顶层 provider 对象。例如，用 provider.only 限定上游服务商，用 provider.allow_fallbacks 控制 OpenRouter 是否尝试备用服务商。原生 Chat Completions、Responses 和由 Anthropic 或 Gemini 转换的聊天请求都保留这些偏好。</p>

      <Heading id="custom">自定义渠道</Heading>
      <p>
        要接的服务不在内置列表里，但兼容 OpenAI 接口？选 <strong>OpenAI Compatible</strong>，
        自己填接口地址和密钥即可。各类中转服务、自建的推理服务都走这个。
      </p>

      <Heading id="split">什么时候该拆分组</Heading>
      <p>
        <strong>该拆的情况：</strong>
      </p>
      <ul>
        <li>对接不同的上游服务——这是硬性的，一个分组只能选一个渠道</li>
        <li>同一服务商，但两批密钥要用不同策略（比如一批主用、一批兜底）</li>
        <li>同一服务商，但要开放给不同应用的模型范围不同</li>
      </ul>
      <p>
        <strong>不用拆的情况：</strong>同一个服务商的多把密钥。
        直接放进一个池子，网关自己会轮转和避让，拆开反而失去了互为备份的效果。
      </p>

      <Notice label="订阅账号" tone="blue">
        Codex、Claude、Antigravity、Grok、Muse Code、Devin 这类账号走的是 OAuth 授权而不是填密钥，
        配置方式有额外的注意事项（尤其是回调端口和远程部署），见{" "}
        <Link href="/docs/groups/subscription">订阅账号</Link>。
      </Notice>
    </DocsPage>
  );
}
