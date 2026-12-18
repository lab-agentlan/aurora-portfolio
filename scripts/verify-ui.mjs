import { chromium } from 'playwright-core'
import { existsSync, mkdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const browserPaths = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
]
const executablePath = browserPaths.find(existsSync)
if (!executablePath) throw new Error('No local Chromium browser was found.')

const output = join(tmpdir(), 'aurora-ui-check')
mkdirSync(output, { recursive: true })
const browser = await chromium.launch({ executablePath, headless: true })
const failures = []
const check = (condition, message) => {
  if (!condition) failures.push(message)
}

try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 })
  const pageErrors = []
  const failedRequests = []
  page.on('pageerror', (error) => pageErrors.push(error.message))
  page.on('requestfailed', (request) => failedRequests.push(`${request.method()} ${request.url()}`))

  await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(1700)
  await page.screenshot({ path: join(output, 'desktop-sphere.png') })

  await page.locator('.sphere-card').first().waitFor()
  check((await page.locator('.sphere-card').count()) === 50, 'The opening image sphere does not contain all 50 remaining photos.')
  const transformBefore = await page.locator('.sphere-world').evaluate((element) => element.style.transform)
  await page.waitForTimeout(350)
  const transformAfter = await page.locator('.sphere-world').evaluate((element) => element.style.transform)
  check(transformBefore !== transformAfter, 'The opening image sphere is not rotating.')
  const visibleCard = await page.locator('.sphere-card').evaluateAll((cards) => {
    for (const [index, card] of cards.entries()) {
      const rect = card.getBoundingClientRect()
      const x = rect.left + rect.width / 2
      const y = rect.top + rect.height / 2
      const hit = document.elementFromPoint(x, y)
      if (hit && (hit === card || card.contains(hit))) return { index, x, y }
    }
    return null
  })
  check(Boolean(visibleCard), 'No sphere image is clickable from the visible hemisphere.')
  if (visibleCard) {
    await page.mouse.click(visibleCard.x, visibleCard.y)
    await page.locator('.lightbox').waitFor()
    check((await page.locator('.lightbox__top strong').textContent())?.includes('/ 50'), 'Sphere image did not open in the lightbox.')
    await page.keyboard.press('ArrowRight')
    check((await page.locator('.lightbox__top strong').textContent())?.includes('/ 50'), 'Sphere lightbox navigation failed.')
    await page.keyboard.press('Escape')
  }
  await page.locator('.sphere-stage').dragTo(page.locator('.sphere-stage'), {
    sourcePosition: { x: 420, y: 330 },
    targetPosition: { x: 610, y: 270 },
  })

  await page.locator('#hero').scrollIntoViewIfNeeded()
  await page.waitForTimeout(900)
  await page.screenshot({ path: join(output, 'desktop-hero.png') })

  await page.locator('#about').scrollIntoViewIfNeeded()
  await page.waitForTimeout(900)
  await page.locator('#about').screenshot({ path: join(output, 'desktop-intro.png') })

  await page.locator('.study-study').first().scrollIntoViewIfNeeded()
  await page.waitForTimeout(700)
  await page.locator('.study-study').first().screenshot({ path: join(output, 'desktop-studies.png') })

  await page.locator('.study-photo').first().click()
  await page.locator('.lightbox').waitFor()
  check((await page.locator('.lightbox__top strong').textContent())?.includes('01 / 05'), 'Lightbox did not open at image 01.')
  const firstPoem = await page.locator('.lightbox__poem').textContent()
  check(Boolean(firstPoem?.trim()), 'The enlarged image does not show its poetic line.')
  await page.waitForTimeout(550)
  await page.screenshot({ path: join(output, 'lightbox-poem.png') })
  await page.keyboard.press('ArrowRight')
  check((await page.locator('.lightbox__top strong').textContent())?.includes('02 / 05'), 'Lightbox arrow navigation failed.')
  const secondPoem = await page.locator('.lightbox__poem').textContent()
  check(Boolean(secondPoem?.trim()) && secondPoem !== firstPoem, 'Each enlarged image does not receive its own poetic line.')
  await page.keyboard.press('Escape')
  check((await page.locator('.lightbox').count()) === 0, 'Lightbox did not close with Escape.')

  await page.locator('#experience').scrollIntoViewIfNeeded()
  await page.waitForTimeout(700)
  await page.locator('.dome-rail__dots button').nth(2).click()
  await page.waitForTimeout(1000)
  check((await page.locator('.dome-story h3').textContent()) === '绿意漂流', 'Dome image switching failed.')
  await page.locator('#experience').screenshot({ path: join(output, 'desktop-dome.png') })

  await page.locator('.tag-lab').scrollIntoViewIfNeeded()
  await page.waitForTimeout(900)
  await page.locator('.choice-row button').nth(1).click()
  await page.locator('.palette-row button').nth(1).click()
  await page.locator('.phrase-list button').nth(1).click()
  const downloadButton = page.locator('.tag-download')
  await downloadButton.waitFor({ state: 'visible' })
  await page.waitForFunction(() => !document.querySelector('.tag-download')?.hasAttribute('disabled'))
  const [download] = await Promise.all([page.waitForEvent('download'), downloadButton.click()])
  const downloadPath = join(output, 'download.png')
  await download.saveAs(downloadPath)
  check(download.suggestedFilename().startsWith('aurora-tag-aur-'), 'Tag download filename is unexpected.')
  check(statSync(downloadPath).size > 30000, 'Downloaded tag PNG is unexpectedly small.')
  await page.locator('.tag-lab').screenshot({ path: join(output, 'desktop-tag.png') })

  const desktopOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  check(desktopOverflow <= 1, `Desktop page overflows horizontally by ${desktopOverflow}px.`)

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
  const mobileVideoRequests = []
  mobile.on('request', (request) => {
    if (request.url().endsWith('.mp4')) mobileVideoRequests.push(request.url())
  })
  await mobile.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' })
  await mobile.evaluate(() => document.fonts.ready)
  await mobile.waitForTimeout(700)
  await mobile.screenshot({ path: join(output, 'mobile-hero.png') })
  check(mobileVideoRequests.length === 0, 'Mobile requested the desktop hero video.')
  const mobileOverflow = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  check(mobileOverflow <= 1, `Mobile page overflows horizontally by ${mobileOverflow}px.`)

  const mobileCard = await mobile.locator('.sphere-card').evaluateAll((cards) => {
    for (const card of cards) {
      const rect = card.getBoundingClientRect()
      const x = rect.left + rect.width / 2
      const y = rect.top + rect.height / 2
      const hit = document.elementFromPoint(x, y)
      if (hit && (hit === card || card.contains(hit))) return { x, y }
    }
    return null
  })
  check(Boolean(mobileCard), 'No sphere image is tappable on the mobile opening view.')
  if (mobileCard) {
    await mobile.touchscreen.tap(mobileCard.x, mobileCard.y)
    await mobile.locator('.lightbox').waitFor()
    check(Boolean((await mobile.locator('.lightbox__poem').textContent())?.trim()), 'Mobile lightbox is missing the poetic line.')
    await mobile.waitForFunction(() => {
      const image = document.querySelector('.lightbox__figure img')
      return image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0
    }, undefined, { timeout: 8000 })
    await mobile.waitForTimeout(550)
    await mobile.screenshot({ path: join(output, 'mobile-lightbox.png') })
    await mobile.keyboard.press('Escape')
  }

  await mobile.locator('.menu-button').click()
  await mobile.waitForTimeout(500)
  check(await mobile.locator('.mobile-menu').isVisible(), 'Mobile navigation did not open.')
  await mobile.screenshot({ path: join(output, 'mobile-menu.png') })
  await mobile.locator('.menu-button').click()

  const mailHref = await page.locator('.contact__mail').getAttribute('href')
  check(mailHref?.startsWith('mailto:hello@aurora.digital?subject='), 'Contact email draft link is invalid.')

  await mobile.locator('#experience').scrollIntoViewIfNeeded()
  await mobile.waitForTimeout(700)
  await mobile.locator('.dome-stage').screenshot({ path: join(output, 'mobile-dome.png') })

  check(pageErrors.length === 0, `Page errors: ${pageErrors.join(' | ')}`)
  check(failedRequests.length === 0, `Failed requests: ${failedRequests.join(' | ')}`)
  console.log(JSON.stringify({ output, checks: failures.length === 0 ? 'passed' : failures, downloadBytes: statSync(downloadPath).size }, null, 2))
  if (failures.length) process.exitCode = 1
} finally {
  await browser.close()
}
