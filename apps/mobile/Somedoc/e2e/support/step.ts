import { device } from 'detox';

/** 스크린샷 파일명 앞에 붙는 순번. 테스트별 폴더 안에서 정렬 순서 = 실행 순서가 되도록 단조 증가시킨다 */
let seq = 0;

/**
 * - 간단설명: E2E 한 단계를 실행하고 끝난 화면을 스크린샷으로 남긴다
 * - 제약사항 및 특이사항:
 *   - Detox는 `takeScreenshot`으로 찍은 파일을 **테스트 종료 시점에** 아티팩트 폴더로 옮긴다. 테스트 도중에는 파일이 없다
 *   - 순번은 전역으로 증가한다. 테스트별 폴더가 따로 생기므로 리셋하지 않아도 폴더 안 정렬은 실행 순서와 같다
 *   - 라벨은 파일명이 되므로 `/`는 쓰지 않는다
 * ---
 * @param label 단계 이름. 뷰어에서 캡션으로 쓰인다
 * @param body 이 단계에서 수행할 조작
 * ---
 * @example
 * await step('이메일 입력', async () => {
 *   await element(by.id('input-email')).typeText('test@test.com');
 * });
 */
export async function step(label: string, body: () => Promise<void>) {
  await body();
  seq += 1;
  await device.takeScreenshot(`${String(seq).padStart(3, '0')}-${label}`);
}
