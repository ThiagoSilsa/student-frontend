import mockData from '../mock/data.mock.json'
import { techDocs } from '../utils/tech-docs'

// Simulação de controller;
class DocsController {
  async getTeam() {
    return mockData
  }

  async getTechDocs() {
    return techDocs
  }
}
export default new DocsController()
