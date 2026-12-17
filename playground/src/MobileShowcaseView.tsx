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
 * 移动端组件 390px 真机比例实景展台。
 * 在桌面浏览器中直接体验 MobileTopBar、ListGroup/ListCell、BottomTabBar、ActionSheet、Drawer(bottom) 与 FAB 的联动质感。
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
    profile: '个人设置',
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[390px_1fr] lg:items-start">
      {/* 390px 真机比例交互画布 */}
      <div
        className="relative mx-auto flex h-[700px] w-full max-w-[390px] flex-col overflow-hidden rounded-[34px] border-4 shadow-2xl"
        style={{
          borderColor: 'var(--border-color)',
          background: 'var(--bg-primary)',
        }}
      >
        <MobileTopBar
          title={titleMap[tab] ?? '移动端预览'}
          subtitle="390px · iPhone 比例"
          onBack={() => toast('点击返回', 'info')}
          trailing={
            <IconButton label="更多操作" size={40} onClick={() => setSheetOpen(true)}>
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
                  <div className="truncate text-[15px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                    欢迎回来
                  </div>
                  <div className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
                    连续练习第 12 天 · 今日目标已完成 80%
                  </div>
                </div>
              </div>

              <ListGroup title="快捷功能">
                <ListCell
                  icon={<Volume2 size={16} />}
                  title="自动盲听播报"
                  subtitle="进入卡片后自动朗读"
                  trailing={<Switch checked={autoPlay} onChange={setAutoPlay} label="自动盲听播报" />}
                />
                <ListCell
                  icon={<Bell size={16} />}
                  title="每日复习提醒"
                  trailing={<Switch checked={remind} onChange={setRemind} label="每日复习提醒" />}
                />
                <ListCell
                  icon={<BookOpen size={16} />}
                  title="切换学习场景"
                  value="咖啡馆点单"
                  showArrow
                  onClick={() => setBottomDrawerOpen(true)}
                />
              </ListGroup>

              <ListGroup title="更多动作">
                <ListCell
                  icon={<Share2 size={16} />}
                  title="打开底部 ActionSheet"
                  showArrow
                  onClick={() => setSheetOpen(true)}
                />
              </ListGroup>
            </>
          )}

          {tab === 'explore' && (
            <ListGroup title="精选场景（点击行弹出底部抽屉）">
              {[
                ['机场值机与托运', '14 句表达'],
                ['餐厅点餐与忌口', '18 句表达'],
                ['会议插话与表达观点', '12 句表达'],
                ['酒店入住与退房', '10 句表达'],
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
            <ListGroup title="账号与隐私" footer="所有数据仅保存在本机，支持随时导出备份。">
              <ListCell icon={<User size={16} />} title="个人资料" value="瓶盖先生" showArrow onClick={() => toast('进入个人资料', 'info')} />
              <ListCell icon={<Shield size={16} />} title="本地数据安全" value="已加密" showArrow onClick={() => toast('本地存储正常', 'success')} />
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

      {/* 右侧操作说明与独立触发区 */}
      <div className="space-y-4">
        <section className="playground-story-block space-y-3 p-5">
          <h3 className="text-[14px] font-semibold" style={{ color: 'var(--text-primary)' }}>
            移动端真机比例实景预览
          </h3>
          <p className="text-[12.5px] leading-6" style={{ color: 'var(--text-secondary)' }}>
            左侧为 390px 标准手机画布，完整组合了 <strong>MobileTopBar</strong>、<strong>ListGroup / ListCell</strong>、
            <strong>BottomTabBar</strong>、<strong>FloatingActionButton</strong>、<strong>ActionSheet</strong> 与{' '}
            <strong>Drawer (bottom)</strong>。切换左下角 4 套语义主题可实时对比浅色/深色移动端表现。
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <ActionButton variant="solid" tone="accent" onClick={() => setSheetOpen(true)}>
              弹出 ActionSheet
            </ActionButton>
            <ActionButton variant="default" onClick={() => setBottomDrawerOpen(true)}>
              弹出底部 Drawer
            </ActionButton>
          </div>
        </section>

        <section className="playground-story-block space-y-2 p-5">
          <h4 className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>
            开箱即带移动端硬保障
          </h4>
          <ul className="list-disc space-y-1.5 pl-4 text-[12px] leading-6" style={{ color: 'var(--text-secondary)' }}>
            <li>所有顶栏、底栏、悬浮按钮、抽屉与 Toast 内置 <code>env(safe-area-inset-top / bottom)</code></li>
            <li>所有触控行与按钮遵循 44px–56px 拇指热区规范，自带 <code>active:scale-95</code> 按压反馈</li>
            <li>全局禁用 WebView 蓝灰点击闪烁（<code>-webkit-tap-highlight-color: transparent</code>）与 300ms 延迟</li>
          </ul>
        </section>
      </div>

      <ActionSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="更多操作"
        description="选择要对当前内容执行的动作"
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
        title="快速切换场景"
        description="单手拇指操作即可完成切换"
        footer={
          <ActionButton variant="solid" tone="accent" className="w-full" onClick={() => { setBottomDrawerOpen(false); toast('已切换场景', 'success') }}>
            确认切换
          </ActionButton>
        }
      >
        <ListGroup>
          <ListCell title="咖啡馆点单" subtitle="14 句常用表达" onClick={() => { setBottomDrawerOpen(false); toast('已进入咖啡馆点单', 'success') }} showArrow />
          <ListCell title="机场值机" subtitle="12 句常用表达" onClick={() => { setBottomDrawerOpen(false); toast('已进入机场值机', 'success') }} showArrow />
        </ListGroup>
      </Drawer>
    </div>
  )
}
