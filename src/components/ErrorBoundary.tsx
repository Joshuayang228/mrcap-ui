import React from 'react'

export interface ErrorBoundaryProps {
  children: React.ReactNode
  title?: string
  description?: string
  reloadLabel?: string
  onReload?: () => void
  onError?: (error: Error, info: React.ErrorInfo) => void
}

interface ErrorBoundaryState {
  hasError: boolean
}

/**
 * 根级渲染错误边界：防止任意子树渲染异常导致整个应用白屏且无恢复入口。
 *
 * 背景：React 未捕获渲染异常会卸载整棵组件树，桌面/移动端 WebView 下用户缺乏刷新入口。
 * 设计意图：仅依赖基础 CSS 变量与内联兜底色，确保即使样式表异常也能稳定展示恢复界面。
 * 关键约束：同时导出 `RootErrorBoundary` 别名以向后兼容 OpenMigo 既有引用。
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[ErrorBoundary] Uncaught render error:', error.name)
    this.props.onError?.(error, info)
  }

  private handleReload = () => {
    if (this.props.onReload) {
      this.props.onReload()
      this.setState({ hasError: false })
      return
    }
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100dvh',
            padding: '24px',
            textAlign: 'center',
            background: 'var(--bg-primary, #edf3f6)',
            color: 'var(--text-primary, #182a33)',
            gap: '12px',
          }}
        >
          <div style={{ fontSize: '18px', fontWeight: 600 }}>
            {this.props.title ?? '界面遇到了意外错误'}
          </div>
          <div style={{ fontSize: '13px', opacity: 0.72, maxWidth: '400px', lineHeight: 1.6 }}>
            {this.props.description ?? '你的本地数据安全无损，点击下方按钮即可重新加载恢复。'}
          </div>
          <button
            type="button"
            onClick={this.handleReload}
            style={{
              marginTop: '8px',
              padding: '8px 18px',
              borderRadius: 'var(--radius-control, 10px)',
              border: 'none',
              background: 'var(--accent, #216f8b)',
              color: '#ffffff',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            {this.props.reloadLabel ?? '重新加载界面'}
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

export const RootErrorBoundary = ErrorBoundary
