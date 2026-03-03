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
  console.log("startRow:", startRow, " endRow:", endRow, " filterModel:", filterModel, " sortModel:", sortModel)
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
            const filterType = filterMeta.type
            const filterValue = filterMeta.filter ? filterMeta.filter.toString().toLowerCase() : ''
            const rowValue = row[colId] ? row[colId].toString().toLowerCase() : ''

            if (filterMeta.filterType === 'text') {
              if (filterType === 'contains') {
                isMatch = isMatch && rowValue.includes(filterValue)
              } else if (filterType === 'notContains') {
                isMatch = isMatch && !rowValue.includes(filterValue)
              } else if (filterType === 'equals') {
                isMatch = isMatch && (rowValue === filterValue)
              } else if (filterType === 'notEqual') {
                isMatch = isMatch && (rowValue !== filterValue)
              } else if (filterType === 'startsWith') {
                isMatch = isMatch && rowValue.startsWith(filterValue)
              } else if (filterType === 'endsWith') {
                isMatch = isMatch && rowValue.endsWith(filterValue)
              }
            }
          }
          return isMatch
        })
      }

      // 2. 정렬 로직 (sortModel 적용)
      if (sortModel.length > 0) {
        const sortMeta = sortModel[0] // 기본적으로 단일 정렬 처리
        const colId = sortMeta.colId
        const sort = sortMeta.sort // 'asc' 또는 'desc'

        processedData.sort((a, b) => {
          const valueA = a[colId]
          const valueB = b[colId]
          if (valueA === valueB) return 0
          if (sort === 'asc') {
            return valueA > valueB ? 1 : -1
          } else {
            return valueA < valueB ? 1 : -1
          }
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
