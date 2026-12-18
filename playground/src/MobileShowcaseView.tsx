import { useState } from 'react'
import {
  Bell,
  BookOpen,
  Compass,
  Home,
  MoreHorizontal,
  Plus,
  Settings,
  Share2,
  Shield,
  Trash2,
  User,
  Volume2,
} from 'lucide-react'
import {
  ActionButton,
  ActionSheet,
  Avatar,
  BottomTabBar,
  Drawer,
  FloatingActionButton,
  IconButton,
  ListCell,
  ListGroup,
  MobileTopBar,
  Switch,
  useToast,
} from 'mrcap-ui'

/**
 * 移动端 390px 真机比例实景展台。
 * 遵循「一屏一重心」原则：不堆砌长篇文字说明卡，直接让真实可交互的 390px 手机画布说话。
 */
export function MobileShowcaseView() {
  const { toast } = useToast()
  const [tab, setTab] = useState('home')
  const [autoPlay, setAutoPlay] = useState(true)
  const [remind, setRemind] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [bottomDrawerOpen, setBottomDrawerOpen] = useState(false)

  const titleMap: Record<string, string> = {
    home: '今日练习',
    explore: '场景库',
    profile: '设置',
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[length:var(--type-caption)]" style={{ color: 'var(--text-muted)' }}>
          390px · iPhone 比例
        </span>
        <div className="flex items-center gap-2">
          <ActionButton size="sm" variant="default" onClick={() => setSheetOpen(true)}>
            ActionSheet
          </ActionButton>
          <ActionButton size="sm" variant="default" onClick={() => setBottomDrawerOpen(true)}>
            底部 Drawer
          </ActionButton>
        </div>
      </div>

      <div
        className="relative mx-auto flex h-[680px] w-full max-w-[390px] flex-col overflow-hidden rounded-[34px] border-4 shadow-2xl"
        style={{
          borderColor: 'var(--border-color)',
          background: 'var(--bg-primary)',
        }}
      >
        <MobileTopBar
          title={titleMap[tab] ?? '首页'}
          onBack={() => toast('返回上一页', 'info')}
          trailing={
            <IconButton label="更多" size={40} onClick={() => setSheetOpen(true)}>
              <MoreHorizontal size={18} />
            </IconButton>
          }
        />

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-3.5 pt-3.5 pb-24 scrollbar-hover">
          {tab === 'home' && (
            <>
              <div
                className="flex items-center gap-3 rounded-[var(--radius-card)] border p-3.5"
                style={{ borderColor: 'var(--border-subtle)', background: 'var(--card-bg)' }}
              >
                <Avatar name="瓶盖先生" size="lg" status="online" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[length:var(--type-title)] font-semibold" style={{ color: 'var(--text-primary)' }}>
                    欢迎回来
                  </div>
                  <div className="text-[length:var(--type-caption)]" style={{ color: 'var(--text-muted)' }}>
                    连续第 12 天 · 今日目标 80%
                  </div>
                </div>
              </div>

              <ListGroup title="偏好">
                <ListCell
                  icon={<Volume2 size={16} />}
                  title="自动盲听播报"
                  trailing={<Switch checked={autoPlay} onChange={setAutoPlay} label="自动盲听播报" />}
                />
                <ListCell
                  icon={<Bell size={16} />}
                  title="每日复习提醒"
                  trailing={<Switch checked={remind} onChange={setRemind} label="每日复习提醒" />}
                />
                <ListCell
                  icon={<BookOpen size={16} />}
                  title="当前场景"
                  value="咖啡馆点单"
                  showArrow
                  onClick={() => setBottomDrawerOpen(true)}
                />
              </ListGroup>

              <ListGroup>
                <ListCell
                  icon={<Share2 size={16} />}
                  title="分享与导出"
                  showArrow
                  onClick={() => setSheetOpen(true)}
                />
              </ListGroup>
            </>
          )}

          {tab === 'explore' && (
            <ListGroup title="场景">
              {[
                ['机场值机与托运', '14 句'],
                ['餐厅点餐与忌口', '18 句'],
                ['会议表达观点', '12 句'],
                ['酒店入住退房', '10 句'],
              ].map(([name, count]) => (
                <ListCell
                  key={name}
                  icon={<Compass size={16} />}
                  title={name}
                  value={count}
                  showArrow
                  onClick={() => setBottomDrawerOpen(true)}
                />
              ))}
            </ListGroup>
          )}

          {tab === 'profile' && (
            <ListGroup title="账号与数据" footer="数据仅保存在本机。">
              <ListCell icon={<User size={16} />} title="个人资料" value="瓶盖先生" showArrow onClick={() => toast('打开个人资料', 'info')} />
              <ListCell icon={<Shield size={16} />} title="本地加密" value="已开启" showArrow onClick={() => toast('本地存储正常', 'success')} />
              <ListCell icon={<Trash2 size={16} />} title="清空本地缓存" tone="danger" onClick={() => setSheetOpen(true)} />
            </ListGroup>
          )}
        </div>

        <FloatingActionButton
          icon={<Plus size={22} />}
          label="新建表达"
          fixed={false}
          aboveTabBar
          onClick={() => setBottomDrawerOpen(true)}
        />

        <BottomTabBar
          activeId={tab}
          onSelect={setTab}
          items={[
            { id: 'home', label: '首页', icon: <Home size={20} /> },
            { id: 'explore', label: '场景', icon: <Compass size={20} />, badge: 3 },
            { id: 'profile', label: '我的', icon: <Settings size={20} />, badge: true },
          ]}
        />
      </div>

      <ActionSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="更多操作"
        actions={[
          { id: 'share', label: '分享给好友', icon: <Share2 size={16} />, onSelect: () => toast('已复制分享链接', 'success') },
          { id: 'export', label: '导出学习记录', onSelect: () => toast('已开始导出', 'info') },
          { id: 'delete', label: '删除本条记录', icon: <Trash2 size={16} />, tone: 'danger', onSelect: () => toast('已删除记录', 'warning') },
        ]}
      />

      <Drawer
        open={bottomDrawerOpen}
        onClose={() => setBottomDrawerOpen(false)}
        side="bottom"
        title="切换场景"
        footer={
          <ActionButton variant="solid" tone="accent" className="w-full" onClick={() => { setBottomDrawerOpen(false); toast('已切换场景', 'success') }}>
            切换并开始
          </ActionButton>
        }
      >
        <ListGroup>
          <ListCell title="咖啡馆点单" value="14 句" onClick={() => { setBottomDrawerOpen(false); toast('已进入咖啡馆点单', 'success') }} showArrow />
          <ListCell title="机场值机" value="12 句" onClick={() => { setBottomDrawerOpen(false); toast('已进入机场值机', 'success') }} showArrow />
        </ListGroup>
      </Drawer>
    </div>
  )
}
