import { MobileSpec } from './MobileSpec'
import { useState } from 'react'
import {
  Check,
  Bell,
  BookOpen,
  Compass,
  Home,
  MoreHorizontal,
  Repeat2,
  Settings,
  Share2,
  Shield,
  User,
  Volume2,
} from 'lucide-react'
import {
  ActionButton,
  ActionSheet,
  Avatar,
  BottomTabBar,
  Drawer,
  type DrawerDetent,
  FloatingActionButton,
  IconButton,
  ListCell,
  ListGroup,
  MobileTopBar,
  Switch,
  useToast,
} from 'mrcap-ui'

const scenes = [
  ['咖啡馆点单', '14 句'],
  ['机场值机与托运', '12 句'],
  ['餐厅点餐与忌口', '18 句'],
  ['酒店入住退房', '10 句'],
]

export function MobileShowcaseView() {
  const { toast } = useToast()
  const [tab, setTab] = useState('home')
  const [autoPlay, setAutoPlay] = useState(true)
  const [remind, setRemind] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [selection, setSelection] = useState<string | null>(null)
  const [scene, setScene] = useState(scenes[0][0])
  const [width, setWidth] = useState(390)
  const [inspect, setInspect] = useState(false)
  const [icons, setIcons] = useState(false)
  const [detent, setDetent] = useState<DrawerDetent>('half')

  const titleMap: Record<string, string> = {
    home: '今日练习',
    explore: '场景库',
    profile: '设置',
  }

  return (
    <div className="mobile-lab">
      <MobileSpec
        width={width} onWidth={setWidth}
        inspect={inspect} onInspect={setInspect}
        icons={icons} onIcons={setIcons}
        onSheet={() => { setSelection(null); setSheetOpen(true) }}
        onDrawer={(height) => { setSheetOpen(false); setDetent(height); setSelection(scene) }}
      />
      <div
        className="mobile-preview relative isolate mx-auto flex h-[680px] w-full flex-col overflow-hidden rounded-[34px] shadow-xl"
        data-inspect={inspect}
        style={{
          maxWidth: width,
          background: 'var(--bg-primary)',
        }}
      >
        <MobileTopBar
          title={titleMap[tab] ?? '首页'}
          onBack={() => toast('返回上一页', 'info')}
          trailing={
            <IconButton label="更多" size={44} onClick={() => setSheetOpen(true)}>
              <MoreHorizontal size={18} />
            </IconButton>
          }
        />

        <div className="min-h-0 flex-1 space-y-[var(--mobile-section-gap)] overflow-y-auto px-[var(--mobile-inset)] pt-[var(--mobile-inset)] pb-[96px] scrollbar-hover">
          {tab === 'home' && (
            <>
              <div
                className="flex items-center gap-3 rounded-[var(--radius-card)] border p-[var(--mobile-inset)]"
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
                  icon={icons && <Volume2 size={16} />}
                  title="自动盲听播报"
                  trailing={<Switch checked={autoPlay} onChange={setAutoPlay} label="自动盲听播报" />}
                />
                <ListCell
                  icon={icons && <Bell size={16} />}
                  title="每日复习提醒"
                  subtitle="每天 20:00 提醒"
                  trailing={<Switch checked={remind} onChange={setRemind} label="每日复习提醒" />}
                />
                <ListCell
                  icon={icons && <BookOpen size={16} />}
                  title="当前场景"
                  value={scene}
                  showArrow
                  onClick={() => setSelection(scene)}
                />
              </ListGroup>

              <ListGroup>
                <ListCell
                  icon={icons && <Share2 size={16} />}
                  title="分享与导出"
                  showArrow
                  onClick={() => setSheetOpen(true)}
                />
              </ListGroup>
            </>
          )}

          {tab === 'explore' && (
            <ListGroup title="场景">
              {scenes.map(([name, count]) => (
                <ListCell
                  key={name}
                  title={name}
                  value={count}
                  showArrow
                  onClick={() => setSelection(name)}
                />
              ))}
            </ListGroup>
          )}

          {tab === 'profile' && (
            <ListGroup title="账号与数据" footer="数据仅保存在本机。">
              <ListCell icon={icons && <User size={16} />} title="个人资料" value="瓶盖先生" showArrow onClick={() => toast('打开个人资料', 'info')} />
              <ListCell icon={icons && <Shield size={16} />} title="本地加密" value="已开启" showArrow onClick={() => toast('本地存储正常', 'success')} />
              <ListCell title="管理学习记录" onClick={() => setSheetOpen(true)} />
            </ListGroup>
          )}
        </div>

        <FloatingActionButton
          icon={<Repeat2 size={22} />}
          label="切换场景"
          fixed={false}
          aboveTabBar
          onClick={() => setSelection(scene)}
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

        <ActionSheet
          contained
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          actions={[
            { id: 'share', label: '分享给好友', onSelect: () => toast('已复制分享链接', 'success') },
            { id: 'export', label: '导出学习记录', onSelect: () => toast('已开始导出', 'info') },
            { id: 'delete', label: '删除本条记录', tone: 'danger', onSelect: () => toast('已删除记录', 'warning') },
          ]}
        />

        <Drawer
          contained
          open={selection !== null}
          onClose={() => setSelection(null)}
          side="bottom"
          detent={detent}
          title="切换场景"
          footer={
            <ActionButton
              size="xl"
              variant="solid"
              tone="accent"
              className="w-full"
              onClick={() => {
                if (!selection) return
                setScene(selection)
                setSelection(null)
                setTab('home')
                toast('已切换场景', 'success')
              }}
            >
              确认切换
            </ActionButton>
          }
        >
          <ListGroup>
            {scenes.map(([name, count]) => (
              <ListCell key={name} title={name} value={count}
                trailing={selection === name ? <Check size={18} aria-label="已选择" /> : null}
                onClick={() => setSelection(name)} />
            ))}
          </ListGroup>
        </Drawer>
      </div>
    </div>
  )
}
