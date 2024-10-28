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

  _applyMiddlewares(handlers, endpointRequireAuth = true) {
    let middlewares = []

    if (this.requireAuth && endpointRequireAuth) middlewares.push(verifyToken)
    for (let handler of handlers) middlewares.push(errorHandler(handler))

    return middlewares
  }

  get(path, ...handlers) {
    this.router.get(path, this._applyMiddlewares(handlers))
  }

  getWithoutAuth(path, ...handlers) {
    this.router.get(path, this._applyMiddlewares(handlers, false))
  }

  post(path, ...handlers) {
    this.router.post(path, this._applyMiddlewares(handlers))
  }

  put(path, ...handlers) {
    this.router.put(path, this._applyMiddlewares(handlers))
  }

  patch(path, ...handlers) {
    this.router.patch(path, this._applyMiddlewares(handlers))
  }

  delete(path, ...handlers) {
    this.router.delete(path, this._applyMiddlewares(handlers))
  }

  getRouter() {
    return this.router
  }
}

module.exports = RouteManager