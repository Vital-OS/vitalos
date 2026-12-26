#!/usr/bin/env node
// Plan catalog.js imports EXPERT_EXERCISES from the fitness-generated bulk file.
// fitness-dev writes that export once codex/ci-fix-fitness-dev-sixpack-path is on
// master and pinned. Older pins omit it, and the shell build fails.
import { appendFileSync, existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { load as yamlLoad } from 'js-yaml'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'src/apps/fitness/src/lib/db/firestore/exerciseBulkData.generated.js')
const exercisesDir = join(root, 'src/apps/fitness/fitness/catalog/kb/exercises')

if (!existsSync(out)) {
  console.error(`ensure-expert-exercises: ${out} fehlt`)
  process.exit(1)
}
if (readFileSync(out, 'utf8').includes('export const EXPERT_EXERCISES')) {
  console.log('ensure-expert-exercises: Export ist schon da')
  process.exit(0)
}
if (!existsSync(exercisesDir)) {
  console.error(`ensure-expert-exercises: KB fehlt: ${exercisesDir}`)
  process.exit(1)
}

function readReviewed(directory) {
  const reviewed = new Map()
  function visit(path) {
    if (!existsSync(path)) return
    for (const entry of readdirSync(path, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const file = join(path, entry.name)
      if (entry.isDirectory()) visit(file)
      else if (entry.isFile() && entry.name.endsWith('.yml') && !entry.name.startsWith('unreviewed_')) {
        const records = yamlLoad(readFileSync(file, 'utf8'))?.exercises
        if (!Array.isArray(records)) continue
        for (const exercise of records) {
          const id = exercise?.exercise_id || exercise?.id
          if (id && exercise.review_state?.status === 'approved' && !reviewed.has(id)) reviewed.set(id, exercise)
        }
      }
    }
  }
  visit(directory)
  return [...reviewed.values()]
}

const reviewed = readReviewed(exercisesDir)
appendFileSync(out, `\nexport const EXPERT_EXERCISES = ${JSON.stringify(reviewed, null, 2)};\n`)
console.log(`ensure-expert-exercises: ${reviewed.length} bestätigte Übungen angehängt`)
