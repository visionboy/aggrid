// mockDataService.js - 실제 서버 페이징 API를 흉내내는 서비스 로컬 파일입니다.

const TOTAL_ROWS = 3000 // 대용량 데이터 시뮬레이션용 (3,000건)
const TYPES = ['TP1', 'TP2']

// 페이지네이션에 사용할 전체 가짜 데이터 배열 구성
const ALL_DATA = Array.from({ length: TOTAL_ROWS }, (_, i) => ({
  TYPE: TYPES[i % 2],
  col1: `서버 데이터 ${i + 1}-1`,
  col2: `서버 데이터 ${i + 1}-2`
}))

/**
 * 서버 API 호출을 시뮬레이션하는 비동기 함수
 * (보통 startRow, endRow 와 같은 param을 가지고 DB에서 불러옵니다)
 * @param {number} startRow
 * @param {number} endRow
 * @param {object} filterModel
 * @param {Array} sortModel
 */
export function fetchPage(startRow, endRow, filterModel = {}, sortModel = []) {
  console.log("startRow:", startRow, " endRow:", endRow)
  console.log("filterModel raw object:", JSON.stringify(filterModel, null, 2))
  console.log("sortModel raw object:", JSON.stringify(sortModel, null, 2))
  return new Promise((resolve) => {
    // 네트워크 지연 시뮬레이션 (150ms ~ 300ms)
    const mockDelay = Math.floor(Math.random() * 150) + 150
    setTimeout(() => {
      let processedData = [...ALL_DATA]

      // 1. 필터링 로직 (filterModel 적용)
      if (Object.keys(filterModel).length > 0) {
        processedData = processedData.filter(row => {
          let isMatch = true
          for (const colId in filterModel) {
            const filterMeta = filterModel[colId]
            const rowValue = row[colId] ? row[colId].toString().toLowerCase() : ''

            // 단일 조건 평가 함수
            const evaluateCondition = (condition) => {
              if (!condition) return true
              if (condition.filterType !== 'text') return true

              const filterType = condition.type
              const filterValue = condition.filter ? condition.filter.toString().toLowerCase() : ''

              if (filterType === 'contains') return rowValue.includes(filterValue)
              if (filterType === 'notContains') return !rowValue.includes(filterValue)
              if (filterType === 'equals') return rowValue === filterValue
              if (filterType === 'notEqual') return rowValue !== filterValue
              if (filterType === 'startsWith') return rowValue.startsWith(filterValue)
              if (filterType === 'endsWith') return rowValue.endsWith(filterValue)

              return true
            }

            // 다중 조건 (AND / OR) 이 있는 경우 (AG Grid v30+ 구조 반영: conditions 배열 사용)
            if (filterMeta.operator && Array.isArray(filterMeta.conditions)) {
              const cond1Match = evaluateCondition(filterMeta.conditions[0])
              const cond2Match = evaluateCondition(filterMeta.conditions[1])

              if (filterMeta.operator === 'AND') {
                isMatch = isMatch && (cond1Match && cond2Match)
              } else if (filterMeta.operator === 'OR') {
                isMatch = isMatch && (cond1Match || cond2Match)
              }
            } else {
              // 단일 조건인 경우
              isMatch = isMatch && evaluateCondition(filterMeta)
            }
          }
          return isMatch
        })
      }

      // 2. 정렬 로직 (sortModel 적용 - 다중 컬럼 정렬 지원)
      if (sortModel.length > 0) {
        processedData.sort((a, b) => {
          // sortModel 배열에 들어있는 정렬 기준들을 순차적으로 평가 (예: [col1 asc, col2 desc])
          for (let i = 0; i < sortModel.length; i++) {
            const sortMeta = sortModel[i]
            const colId = sortMeta.colId
            const sortOrder = sortMeta.sort // 'asc' 또는 'desc'

            const valueA = a[colId]
            const valueB = b[colId]

            if (valueA === valueB) {
              // 현재 컬럼의 값이 같으면 다음 정렬 기준으로 넘어감
              continue
            }

            // 값이 다를 경우 현재 컬럼의 기준에 따라 즉시 1 또는 -1 반환
            if (sortOrder === 'asc') {
              return valueA > valueB ? 1 : -1
            } else {
              return valueA < valueB ? 1 : -1
            }
          }
          // 모든 정렬 기준에 대해 값이 완벽히 동일하면 순서 변경 없음
          return 0
        })
      }

      const rowsThisPage = processedData.slice(startRow, endRow)
      resolve({
        rows: rowsThisPage,
        totalCount: processedData.length
      })
    }, mockDelay)
  })
}
