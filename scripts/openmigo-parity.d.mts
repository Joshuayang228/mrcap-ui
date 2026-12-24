export interface ParitySignalDiff {
  signal: string
  label: string
  mrcapUi: boolean
  openMigo: boolean
}

export type ParityStatus =
  | 'diverged-implementation'
  | 'props-diff-needs-runtime-check'
  | 'static-surface-aligned-unverified'

export type ConsumerChannel =
  | 'direct-mrcap-ui'
  | 'mixed-import'
  | 'local-foundation'
  | 'local-outside-foundation'
  | 'unused-in-app-src'

export interface ParityOverlapItem {
  name: string
  registered: boolean
  maturity: string
  mrcapUiFile: string
  openMigoFile: string
  parityStatus: ParityStatus
  runtimeBehaviorVerified: false
  consumerChannel: ConsumerChannel
  directImportFiles: number
  localFoundationFiles: number
  outsideFoundationFiles: number
  signalDiffs: ParitySignalDiff[]
  propsDiff: {
    shared: string[]
    onlyMrcapUi: string[]
    onlyOpenMigo: string[]
  }
}

export interface ParityImportUsage {
  symbol: string
  fileCount: number
  files: string[]
  specifiers: string[]
}

export interface OpenMigoParityReport {
  guarantees: {
    readOnly: true
    nameOverlapDoesNotImplyBehavioralParity: true
    directImportDoesNotImplyStable: true
  }
  summary: {
    mrcapUiExportCount: number
    mrcapUiRegisteredCount: number
    openMigoFoundationExportCount: number
    overlapCount: number
    onlyMrcapUiCount: number
    onlyOpenMigoCount: number
    appScannedFiles: number
    directMrcapUiSymbols: number
    directRegisteredAssets: number
    localFoundationSymbols: number
    localOutsideFoundationSymbols: number
    mixedImportSymbols: number
    parityCounts: {
      divergedImplementation: number
      propsDiffNeedsRuntimeCheck: number
      staticSurfaceAlignedUnverified: number
    }
  }
  overlap: ParityOverlapItem[]
  onlyMrcapUi: Array<{
    name: string
    registered: boolean
    maturity: string
    file: string
    directImportFiles: number
    outsideFoundationFiles: number
  }>
  onlyOpenMigo: Array<{
    name: string
    file: string
    localFoundationFiles: number
  }>
  imports: {
    scannedFileCount: number
    directMrcapUi: ParityImportUsage[]
    directMrcapUiSubpaths: ParityImportUsage[]
    localFoundation: ParityImportUsage[]
    localOutsideFoundation: ParityImportUsage[]
  }
}

export function collectSourceFiles(
  dir: string,
  options?: {
    skipDir?: string | null
    includeTests?: boolean
    fsOps?: {
      readdirSync: (path: string) => string[]
      lstatSync: (path: string) => {
        isSymbolicLink: () => boolean
        isDirectory: () => boolean
        isFile: () => boolean
      }
      realpathSync: (path: string) => string
    }
  },
): string[]

export function runOpenMigoParityAudit(options: {
  foundationDir: string
  appSrcDir: string
  uiSrcDir?: string
}): OpenMigoParityReport

export function formatParityMarkdown(report: OpenMigoParityReport): string

export function parseCliArgs(argv: string[]): {
  foundationDir: string
  appSrcDir: string
  uiSrcDir: string
  json: boolean
  help: boolean
}
