import { app } from 'electron'
import { type IpcContext, IpcMethod, IpcService } from 'electron-ipc-decorator'
import { prepareAppQuit } from '../../lib/app-quit'
import { canUseAppAutoUpdater, isMicrosoftStore } from '../../lib/app-update-policy'

const GITHUB_RELEASES_API_URL = 'https://api.github.com/repos/XeroChina/VidBee/releases/latest'
const LEADING_V_RE = /^v/i

const isNewerVersion = (latest: string, current: string): boolean => {
  const toSegments = (version: string) =>
    version.split(/[.-]/).map((segment) => {
      const parsed = Number.parseInt(segment, 10)
      return Number.isNaN(parsed) ? 0 : parsed
    })

  const latestSegments = toSegments(latest)
  const currentSegments = toSegments(current)
  const maxLength = Math.max(latestSegments.length, currentSegments.length)

  for (let index = 0; index < maxLength; index += 1) {
    const latestValue = latestSegments[index] ?? 0
    const currentValue = currentSegments[index] ?? 0

    if (latestValue > currentValue) {
      return true
    }

    if (latestValue < currentValue) {
      return false
    }
  }

  return false
}

const checkLatestGithubRelease = async (
  currentVersion: string
): Promise<{ available: boolean; version?: string; error?: string }> => {
  try {
    const response = await fetch(GITHUB_RELEASES_API_URL, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': `VidBee/${currentVersion}`
      }
    })
    if (!response.ok) {
      return {
        available: false,
        error: `GitHub API returned HTTP ${response.status}`
      }
    }
    const data = (await response.json()) as { tag_name?: string }
    const rawTag = typeof data.tag_name === 'string' ? data.tag_name.trim() : ''
    const latestVersion = rawTag.replace(LEADING_V_RE, '')
    if (!latestVersion) {
      return {
        available: false,
        version: currentVersion
      }
    }
    return {
      available: isNewerVersion(latestVersion, currentVersion),
      version: latestVersion
    }
  } catch (error) {
    return {
      available: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

class UpdateService extends IpcService {
  static readonly groupName = 'update'

  @IpcMethod()
  async checkForUpdates(
    _context: IpcContext
  ): Promise<{ available: boolean; version?: string; error?: string }> {
    const currentVersion = app.getVersion()

    if (isMicrosoftStore) {
      return {
        available: false,
        version: currentVersion
      }
    }

    if (!canUseAppAutoUpdater) {
      return checkLatestGithubRelease(currentVersion)
    }

    try {
      const { autoUpdater } = await import('electron-updater')
      const result = await autoUpdater.checkForUpdates()
      const latestVersion = result?.updateInfo?.version

      if (latestVersion && isNewerVersion(latestVersion, currentVersion)) {
        return {
          available: true,
          version: latestVersion
        }
      }

      return {
        available: false,
        version: latestVersion ?? currentVersion
      }
    } catch (error) {
      return {
        available: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  @IpcMethod()
  async downloadUpdate(_context: IpcContext): Promise<{ success: boolean; error?: string }> {
    if (!canUseAppAutoUpdater) {
      return {
        success: false,
        error: 'App auto-updates are disabled for this distribution'
      }
    }

    try {
      const { autoUpdater } = await import('electron-updater')
      await autoUpdater.downloadUpdate()
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /** Finish shutdown work before the updater takes ownership of quit and restart. */
  @IpcMethod()
  async quitAndInstall(_context: IpcContext): Promise<void> {
    if (!canUseAppAutoUpdater) {
      return
    }

    const { autoUpdater } = await import('electron-updater')
    await prepareAppQuit()
    autoUpdater.quitAndInstall()
  }

  @IpcMethod()
  getCurrentVersion(_context: IpcContext): string {
    return app.getVersion()
  }

  /** Identify installations whose application updates are managed by Microsoft Store. */
  @IpcMethod()
  isStoreManaged(_context: IpcContext): boolean {
    return isMicrosoftStore
  }

  @IpcMethod()
  isAutoUpdateEnabled(_context: IpcContext): boolean {
    return canUseAppAutoUpdater
  }
}

export { UpdateService }
