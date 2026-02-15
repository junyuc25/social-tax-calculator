'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import * as XLSX from 'xlsx'

type Status = 'idle' | 'loading' | 'success' | 'error'

interface UploadState {
  status: Status
  message: string
}

function useUploadState() {
  return useState<UploadState>({ status: 'idle', message: '' })
}

export default function UploadPage() {
  const citiesInputRef = useRef<HTMLInputElement>(null)
  const salariesInputRef = useRef<HTMLInputElement>(null)

  const [citiesState, setCitiesState] = useUploadState()
  const [salariesState, setSalariesState] = useUploadState()
  const [calcState, setCalcState] = useUploadState()

  async function handleUpload(
    file: File,
    endpoint: string,
    setState: (s: UploadState) => void
  ) {
    setState({ status: 'loading', message: '正在解析文件...' })
    try {
      const buffer = await file.arrayBuffer()
      const workbook = XLSX.read(buffer, { type: 'array' })
      const sheetName = workbook.SheetNames[0]
      const sheet = workbook.Sheets[sheetName]
      const rows = XLSX.utils.sheet_to_json(sheet)

      if (rows.length === 0) {
        setState({ status: 'error', message: 'Excel 文件中没有数据行' })
        return
      }

      setState({ status: 'loading', message: `正在上传 ${rows.length} 条数据...` })

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rows),
      })

      const data = await res.json()

      if (!res.ok) {
        setState({ status: 'error', message: data.error || '上传失败' })
      } else {
        setState({ status: 'success', message: `成功上传 ${data.count} 条数据` })
      }
    } catch (e) {
      setState({ status: 'error', message: `文件解析失败: ${e}` })
    }
  }

  async function handleCalculate() {
    setCalcState({ status: 'loading', message: '正在执行计算...' })
    try {
      const res = await fetch('/api/calculate', { method: 'POST' })
      const data = await res.json()

      if (!res.ok) {
        setCalcState({ status: 'error', message: data.error || '计算失败' })
      } else {
        setCalcState({ status: 'success', message: `计算完成，已写入 ${data.count} 位员工的结果` })
      }
    } catch (e) {
      setCalcState({ status: 'error', message: `请求失败: ${e}` })
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-xl mx-auto">
        <div className="mb-6">
          <Link href="/" className="text-sm text-gray-500 hover:text-gray-700">← 返回主页</Link>
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-8">数据上传与操作</h1>

        <div className="flex flex-col gap-6">
          {/* 上传 cities */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-700 mb-1">上传城市社保标准</h2>
            <p className="text-sm text-gray-400 mb-4">
              Excel 列名需与数据库字段一致：city_name、year、base_min、base_max、rate
            </p>
            <input
              ref={citiesInputRef}
              type="file"
              accept=".xlsx,.xls"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleUpload(file, '/api/upload-cities', setCitiesState)
                e.target.value = ''
              }}
            />
            <button
              onClick={() => citiesInputRef.current?.click()}
              disabled={citiesState.status === 'loading'}
              className="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {citiesState.status === 'loading' ? '处理中...' : '选择文件并上传'}
            </button>
            <StatusMessage state={citiesState} />
          </div>

          {/* 上传 salaries */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-700 mb-1">上传员工工资数据</h2>
            <p className="text-sm text-gray-400 mb-4">
              Excel 列名需与数据库字段一致：employee_id、employee_name、month、salary_amount
            </p>
            <input
              ref={salariesInputRef}
              type="file"
              accept=".xlsx,.xls"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleUpload(file, '/api/upload-salaries', setSalariesState)
                e.target.value = ''
              }}
            />
            <button
              onClick={() => salariesInputRef.current?.click()}
              disabled={salariesState.status === 'loading'}
              className="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {salariesState.status === 'loading' ? '处理中...' : '选择文件并上传'}
            </button>
            <StatusMessage state={salariesState} />
          </div>

          {/* 执行计算 */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-700 mb-1">执行计算并存储结果</h2>
            <p className="text-sm text-gray-400 mb-4">
              基于已上传的数据计算每位员工的社保缴费基数和公司缴纳金额，并写入结果表。
            </p>
            <button
              onClick={handleCalculate}
              disabled={calcState.status === 'loading'}
              className="px-5 py-2.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {calcState.status === 'loading' ? '计算中...' : '执行计算'}
            </button>
            <StatusMessage state={calcState} />
          </div>
        </div>
      </div>
    </main>
  )
}

function StatusMessage({ state }: { state: UploadState }) {
  if (state.status === 'idle') return null

  const colorClass =
    state.status === 'success'
      ? 'text-green-600'
      : state.status === 'error'
      ? 'text-red-600'
      : 'text-gray-500'

  return (
    <p className={`mt-3 text-sm ${colorClass}`}>{state.message}</p>
  )
}
