import { isValidObjectId } from 'mongoose'
import { HttpError } from '../utils/http-error.js'

/**
 * Middleware de validación de input.
 *
 * Cada esquema describe los campos esperados de body, params y/o query:
 *   validate({ body: { email: { type: 'string', required: true, email: true } } })
 *
 * - Rechaza con 400 y la lista de errores por campo.
 * - Normaliza (trim, lowercase, números) y DESCARTA cualquier campo no declarado
 *   del body, lo que evita asignaciones masivas e inyección de operadores ($gt, etc).
 * - El query validado queda en req.validatedQuery (en Express 5 req.query es de sólo lectura).
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function checkField (rawValue, rule) {
  const isMissing = rawValue === undefined || rawValue === null || rawValue === ''
  if (isMissing) {
    if (rule.required) return { error: 'es obligatorio' }
    return { skip: true }
  }

  switch (rule.type) {
    case 'string': {
      if (typeof rawValue !== 'string') return { error: 'debe ser texto' }
      let value = rule.trim === false ? rawValue : rawValue.trim()
      if (rule.lowercase) value = value.toLowerCase()
      if (value === '' && rule.required) return { error: 'es obligatorio' }
      if (rule.min !== undefined && value.length < rule.min) return { error: `debe tener al menos ${rule.min} caracteres` }
      if (rule.max !== undefined && value.length > rule.max) return { error: `debe tener como máximo ${rule.max} caracteres` }
      if (rule.email && !EMAIL_PATTERN.test(value)) return { error: 'no es un email válido' }
      if (rule.pattern && !rule.pattern.test(value)) return { error: rule.patternMessage ?? 'tiene un formato inválido' }
      if (rule.enum && !rule.enum.includes(value)) return { error: `debe ser uno de: ${rule.enum.join(', ')}` }
      return { value }
    }

    case 'objectId': {
      if (typeof rawValue !== 'string' || !isValidObjectId(rawValue) || !/^[a-f\d]{24}$/i.test(rawValue)) {
        return { error: 'no es un identificador válido' }
      }
      return { value: rawValue }
    }

    case 'int': {
      const value = typeof rawValue === 'number' ? rawValue : Number(rawValue)
      if (!Number.isInteger(value)) return { error: 'debe ser un número entero' }
      if (rule.min !== undefined && value < rule.min) return { error: `debe ser mayor o igual a ${rule.min}` }
      if (rule.max !== undefined && value > rule.max) return { error: `debe ser menor o igual a ${rule.max}` }
      return { value }
    }

    case 'date': {
      const value = new Date(rawValue)
      if (typeof rawValue !== 'string' || Number.isNaN(value.getTime())) return { error: 'debe ser una fecha válida (ISO 8601)' }
      return { value: value.toISOString() }
    }

    default:
      throw new Error(`[validate] Tipo de regla desconocido: ${rule.type}`)
  }
}

function checkSection (source, rules, sectionName, errors) {
  const input = source && typeof source === 'object' && !Array.isArray(source) ? source : {}
  const clean = {}

  for (const [field, rule] of Object.entries(rules)) {
    const result = checkField(input[field], rule)
    if (result.error) {
      errors.push({ field, location: sectionName, message: `${rule.label ?? field} ${result.error}` })
    } else if (!result.skip) {
      clean[field] = result.value
    }
  }

  return clean
}

export function validate ({ body, params, query, requireAnyOf } = {}) {
  return function validationMiddleware (request, _response, next) {
    const errors = []

    if (body) {
      if (request.body !== undefined && (typeof request.body !== 'object' || Array.isArray(request.body))) {
        throw HttpError.badRequest('El body debe ser un objeto JSON')
      }
      request.body = checkSection(request.body, body, 'body', errors)

      if (requireAnyOf && !requireAnyOf.some(field => request.body[field] !== undefined)) {
        errors.push({ field: requireAnyOf.join('|'), location: 'body', message: `Enviá al menos uno de: ${requireAnyOf.join(', ')}` })
      }
    }

    if (params) checkSection(request.params, params, 'params', errors)
    if (query) request.validatedQuery = checkSection(request.query, query, 'query', errors)

    if (errors.length > 0) {
      throw HttpError.badRequest('Hay datos inválidos en la solicitud', { code: 'VALIDATION_ERROR', details: errors })
    }

    next()
  }
}
