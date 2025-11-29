import { useMemo, useState } from 'react'
import './App.css'

type OrderStatus = 'pending' | 'confirmed' | 'in-progress' | 'done'

type RouteStop = {
  id: string
  name: string
  plannedTime: string
  status: 'waiting' | 'checked'
  photo?: string
  note?: string
  fee?: string
}

type Order = {
  id: string
  title: string
  guest: string
  status: OrderStatus
  date: string
  port?: string
  startTime?: string
  returnTime?: string
  language: string
  city: string
  crewCount?: number
  pickupPort?: string
  startDate?: string
  endDate?: string
  durationHours?: number
  vehiclePlate?: string
  includedServices?: string[]
  selfPaidServices?: string[]
  guideNotes?: string[]
  route: RouteStop[]
  receipts: string[]
}

const mockOrders: Order[] = [
  {
    id: 'ORD-20251117-672957',
    title: '下船行程安排书 · 南京新港',
    guest: '船员 5 人',
    status: 'pending',
    date: '2025-11-18',
    port: '新生圩码头 / 南京',
    startTime: '12:15',
    returnTime: '20:30',
    language: '英 - 中',
    city: '南京新港码头',
    crewCount: 5,
    pickupPort: '南京新港码头 (XinShengWei Port)',
    startDate: '2025-11-18',
    endDate: '2025-11-18',
    durationHours: 8,
    vehiclePlate: '苏AM7U19',
    includedServices: [
      '私人接送：码头-餐厅-SPA-KTV-码头',
      'Garden One Chinese Restaurant 预订',
      'SPA 按摩 1.5-2 小时',
      'KTV 套房含酒水（Hennessy VSOP ×4，Chivas 12 ×2）',
      '送返码头',
    ],
    selfPaidServices: [
      'Deji Plaza 购物',
      'Mega Supermarket 购物',
    ],
    guideNotes: [
      '实时关注交通，必要时提前出发；保持与司机沟通。',
      '餐厅与KTV已预定，按时抵达即可；告知船员可选菜品与需求。',
      '购物自费，提前提示退税/支付方式；陪同引导但不代付。',
      'SPA 前确认按摩类型与强度，协助沟通个性化需求。',
      '返程预留 45 分钟车程，确保 20:30 前抵达船只。',
    ],
    route: [
      {
        id: 'r1',
        name: '接船 · 会合',
        plannedTime: '12:15',
        status: 'waiting',
        fee: '已支付 · 私人接送，车牌苏AM7U19，车程约45分钟',
        note: '确保准时接到 5 人，实时关注交通并与司机沟通。',
      },
      {
        id: 'r2',
        name: '前往餐厅',
        plannedTime: '12:45',
        status: 'waiting',
        fee: '已支付 · 私人接送',
        note: 'Garden One Chinese Restaurant 已预定，无需等位。',
      },
      {
        id: 'r3',
        name: '午餐',
        plannedTime: '13:00',
        status: 'waiting',
        fee: '已支付 · 餐厅预定完成',
        note: '自助/点餐，记录偏好并催菜，确保用餐高效。',
      },
      {
        id: 'r4',
        name: '自由活动与购物',
        plannedTime: '14:00',
        status: 'waiting',
        fee: '自费 · Deji Plaza / Mega Supermarket',
        note: '提前说明退税与支付方式，陪同引导但不代付。',
      },
      {
        id: 'r5',
        name: 'SPA 按摩',
        plannedTime: '16:00',
        status: 'waiting',
        fee: '已支付 · 按摩 1.5-2 小时',
        note: '提前确认按摩类型/强度，协助沟通个性化需求。',
      },
      {
        id: 'r6',
        name: 'KTV 娱乐',
        plannedTime: '18:00',
        status: 'waiting',
        fee: '已支付 · 套房含 Hennessy VSOP×4, Chivas12×2',
        note: '提前验设备和歌单，确保酒水与设备到位。',
      },
      {
        id: 'r7',
        name: '返回码头',
        plannedTime: '19:45',
        status: 'waiting',
        fee: '已支付 · 私人接送',
        note: '车程约45分钟，预留交通缓冲，确保准时抵达。',
      },
      {
        id: 'r8',
        name: '送返船只 · 结束',
        plannedTime: '20:30',
        status: 'waiting',
        fee: '已支付',
        note: '完成安全确认，结束服务。',
      },
    ],
    receipts: [],
  },
  {
    id: 'ORD-24002',
    title: '机场接送 + 翻译',
    guest: 'Smith Family 2 pax',
    status: 'in-progress',
    date: '2024-12-10 12:00',
    language: '中 - 英',
    city: '浦东机场 T2',
    route: [
      { id: 'r1', name: '机场集合', plannedTime: '12:00', status: 'checked' },
      { id: 'r2', name: '酒店入住协助', plannedTime: '12:45', status: 'waiting' },
    ],
    receipts: [],
  },
]

function App() {
  const [orders, setOrders] = useState<Order[]>(mockOrders)
  const [selectedId, setSelectedId] = useState<string>(mockOrders[0]?.id ?? '')
  const [message, setMessage] = useState<string>('')
  const [view, setView] = useState<'list' | 'detail'>('list')

  const selected = useMemo(
    () => orders.find((o) => o.id === selectedId),
    [orders, selectedId],
  )

  const updateOrder = (orderId: string, updater: (order: Order) => Order) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updater(o) : o)))
  }

  const handleConfirmOrder = (orderId: string) => {
    updateOrder(orderId, (order) => ({
      ...order,
      status: order.status === 'pending' ? 'confirmed' : order.status,
    }))
    setMessage('订单已确认，可开始执行路线')
  }

  const handleCheckIn = (orderId: string, stopId: string, file: File | null) => {
    if (!file) return
    const photoUrl = file ? URL.createObjectURL(file) : undefined
    updateOrder(orderId, (order) => ({
      ...order,
      status: order.status === 'confirmed' ? 'in-progress' : order.status,
      route: order.route.map((stop) =>
        stop.id === stopId
          ? { ...stop, status: 'checked', photo: photoUrl ?? stop.photo }
          : stop,
      ),
    }))
    setMessage('已完成打卡')
  }

  const handleNoteUpdate = (orderId: string, stopId: string, note: string) => {
    updateOrder(orderId, (order) => ({
      ...order,
      route: order.route.map((stop) =>
        stop.id === stopId ? { ...stop, note } : stop,
      ),
    }))
  }

  const handleReceiptUpload = (orderId: string, files: FileList | null) => {
    if (!files || files.length === 0) return
    const previews = Array.from(files).map((f) => URL.createObjectURL(f))
    updateOrder(orderId, (order) => ({
      ...order,
      receipts: [...order.receipts, ...previews],
    }))
    setMessage('票据已上传')
  }

  return (
    <div className="page">
      <header className="topbar">
        {view === 'detail' ? (
          <button className="ghost back" onClick={() => setView('list')}>
            ← 返回
          </button>
        ) : (
          <div>
            <div className="eyebrow">Dockday · 地陪工作台</div>
            <h1>我的任务</h1>
          </div>
        )}
        <div className="pill">{orders.length} 单</div>
      </header>

      {view === 'list' ? (
        <div className="list">
          {orders.map((order) => (
            <button
              key={order.id}
              className="list-item"
              onClick={() => {
                setSelectedId(order.id)
                setView('detail')
              }}
            >
              <div className="list-title">
                {order.date} · {order.port ?? order.city}
              </div>
              <div className="list-meta">
                <span>
                  {order.startTime ?? order.route[0]?.plannedTime ?? '--'} -{' '}
                  {order.returnTime ??
                    order.route[order.route.length - 1]?.plannedTime ??
                    '--'}
                </span>
              </div>
              <div className="list-meta">
                <span>船员 {order.crewCount ?? order.guest}</span>
              </div>
              <div className={`status ${order.status}`}>{order.status}</div>
            </button>
          ))}
        </div>
      ) : null}

      {view === 'detail' && selected ? (
        <main className="panel">
          <div className="panel-head">
            <div>
              <div className="panel-title">{selected.title}</div>
              <div className="muted">
                {selected.guest} · {selected.language} · {selected.city}
              </div>
              <div className="muted">{selected.date}</div>
            </div>
            <div className="actions">
              <button
                className="ghost"
                onClick={() => handleConfirmOrder(selected.id)}
                disabled={selected.status !== 'pending'}
              >
                {selected.status === 'pending' ? '确认订单' : '已确认'}
              </button>
              <button
                className="primary"
                onClick={() =>
                  updateOrder(selected.id, (order) => ({
                    ...order,
                    status: 'done',
                  }))
                }
                disabled={selected.status === 'done'}
              >
                完成服务
              </button>
            </div>
          </div>

          <section className="card info">
            <div className="info-row">
              <span>订单编号</span>
              <strong>{selected.id}</strong>
            </div>
            <div className="info-row">
              <span>船员人数</span>
              <strong>{selected.crewCount ?? '-'}</strong>
            </div>
            <div className="info-row">
              <span>下船地点</span>
              <strong>{selected.pickupPort ?? '-'}</strong>
            </div>
            <div className="info-row">
              <span>接船日期</span>
              <strong>{selected.startDate ?? '-'}</strong>
            </div>
            <div className="info-row">
              <span>回程日期</span>
              <strong>{selected.endDate ?? '-'}</strong>
            </div>
            <div className="info-row">
              <span>服务时长</span>
              <strong>{selected.durationHours ? `${selected.durationHours} 小时` : '-'}</strong>
            </div>
            <div className="info-row">
              <span>车牌</span>
              <strong>{selected.vehiclePlate ?? '-'}</strong>
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <div className="card-title">服务内容</div>
            </div>
            <div className="list-block">
              <div className="tag">已支付</div>
              <ul>
                {selected.includedServices?.map((item, idx) => (
                  <li key={idx}>{item}</li>
                )) ?? <li>无</li>}
              </ul>
            </div>
            <div className="list-block">
              <div className="tag muted">自费</div>
              <ul>
                {selected.selfPaidServices?.map((item, idx) => (
                  <li key={idx}>{item}</li>
                )) ?? <li>无</li>}
              </ul>
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <div className="card-title">地陪提示</div>
            </div>
            <ul className="bullet">
              {selected.guideNotes?.map((tip, idx) => (
                <li key={idx}>{tip}</li>
              )) ?? <li>无</li>}
            </ul>
          </section>

          <section className="card">
            <div className="card-head">
              <div className="card-title">路线 / 打卡</div>
              <div className="muted">按节点完成并上传现场照片</div>
            </div>
            <div className="timeline">
              {selected.route.map((stop) => (
                <div key={stop.id} className="stop">
                  <div className="dot" data-status={stop.status} />
                  <div className="stop-body">
                    <div className="stop-title">
                      {stop.name} <span className="chip">{stop.plannedTime}</span>
                    </div>
                    {stop.fee ? <div className="fee">{stop.fee}</div> : null}
                    <div className="muted">
                      {stop.status === 'checked' ? '已完成' : '待打卡'}
                    </div>
                    <div className="stop-actions">
                      <label className="upload">
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          onChange={(e) =>
                            handleCheckIn(
                              selected.id,
                              stop.id,
                              e.target.files?.[0] ?? null,
                            )
                          }
                        />
                        {stop.status === 'checked' ? '重新上传' : '拍照打卡'}
                      </label>
                      <input
                        className="note-input"
                        placeholder="备注（可选）"
                        defaultValue={stop.note ?? ''}
                        onBlur={(e) =>
                          handleNoteUpdate(selected.id, stop.id, e.target.value)
                        }
                      />
                    </div>
                    {stop.photo ? (
                      <img src={stop.photo} className="preview" alt="现场照片" />
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <div className="card-title">票据上传</div>
              <div className="muted">交通、门票等花销凭证</div>
            </div>
            <label className="upload wide">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handleReceiptUpload(selected.id, e.target.files)}
              />
              上传票据
            </label>
            <div className="receipt-grid">
              {selected.receipts.length === 0 ? (
                <div className="muted">暂无票据</div>
              ) : (
                selected.receipts.map((url, idx) => (
                  <img key={idx} src={url} className="preview" alt="票据" />
                ))
              )}
            </div>
          </section>

          {message ? <div className="toast">{message}</div> : null}
        </main>
      ) : null}
    </div>
  )
}

export default App
