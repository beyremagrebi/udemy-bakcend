const express = require("express")
const { errorHandler } = require("../middlewares/errorHandler")
const { verifyToken } = require("../middlewares/verifyToken")

/**
 * @Author: Jamel Bouassida
 * @Description: This class is a wrapper around express.Router
 * It allows to apply middlewares to all routes
 * It also allows to specify if a route requires authentication
 */
class RouteManager {
  constructor(requireAuth) {
    this.requireAuth = requireAuth ?? true
    this.router = express.Router()
  }

  _applyMiddlewares() {
    let middlewares = []

    middlewares.push(errorHandler)
    if (this.requireAuth) middlewares.push(verifyToken)

    return middlewares
  }

  get(path, ...middlewares) {
    this.router.get(path, [...this._applyMiddlewares(), ...middlewares])
  }

  post(path, ...middlewares) {
    this.router.post(path, [...this._applyMiddlewares(), ...middlewares])
  }

  put(path, ...middlewares) {
    this.router.put(path, [...this._applyMiddlewares(), ...middlewares])
  }

  patch(path, ...middlewares) {
    this.router.patch(path, [...this._applyMiddlewares(), ...middlewares])
  }

  delete(path, ...middlewares) {
    this.router.delete(path, [...this._applyMiddlewares(), ...middlewares])
  }

  getRouter() {
    return this.router
  }
}

module.exports = RouteManager