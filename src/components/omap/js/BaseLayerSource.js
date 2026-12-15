import XYZ from 'ol/source/XYZ'

var BaseLayerSource = {}
var customSourceCache = {}

  // 开放底图（https、免 key），替换原天地图 / 高德 / 本地 GeoServer 底图
  var ESRI_ATTR = 'Tiles &copy; <a href="https://www.esri.com/" target="_blank">Esri</a> &mdash; Esri, Maxar, Earthstar Geographics, USGS, and the GIS User Community'

  // 卫星影像
  var ESRI_IMG = new XYZ({
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attributions: ESRI_ATTR,
    maxZoom: 19,
    crossOrigin: 'anonymous'
  })
  // 影像注记（边界、地名）
  var ESRI_REF = new XYZ({
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
    maxZoom: 19,
    crossOrigin: 'anonymous'
  })
  // 地形图（自带注记）
  var ESRI_TOPO = new XYZ({
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
    attributions: ESRI_ATTR,
    maxZoom: 19,
    crossOrigin: 'anonymous'
  })
  // 浅灰底图（底图与注记分层，便于注记开关；突出断层等专题数据）
  var ESRI_GRAY = new XYZ({
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    attributions: ESRI_ATTR,
    maxZoom: 16,
    crossOrigin: 'anonymous'
  })
  var ESRI_GRAY_REF = new XYZ({
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
    maxZoom: 16,
    crossOrigin: 'anonymous'
  })

  BaseLayerSource.imagery = [ESRI_IMG, ESRI_REF]
  BaseLayerSource.terrain = [ESRI_TOPO]
  BaseLayerSource.gray = [ESRI_GRAY, ESRI_GRAY_REF]

  /**
   * TODO url解析这里还有问题，需要修改
   * @param {*} key 
   * @param {*} purl 
   * @param {*} proj 
   * @param {*} start 
   * @param {*} end 
   * @param {*} maxZoom 
   * @param {*} minZoom 
   * @param {*} imageSize 
   * @returns 
   */
  export function createXYZSource(purl, proj, start, end, maxZoom, minZoom, imageSize){
     let xyz = customSourceCache[purl]
     if(xyz) return xyz;
     xyz = new XYZ({
          tileUrlFunction: function(TileCoord, number,  Projection) {
              var url = purl.replace(/{serverPort}/, '{' + start + '-' + end + '}')

              let regexyz = /{\d{0,9}[+-]{0,1}z[+-]{0,1}\d{0,9}}/
              let isXYZ = url.match(regexyz)
              if(isXYZ == null){
                  var url = purl.replace(/{serverPort}/, '{' + start + '-' + end + '}')
                  var regex_z = /{\d{0,9}[+-]{0,1}level[+-]{0,1}\d{0,9}}/
                  var regex_x = /{\d{0,9}[+-]{0,1}col[+-]{0,1}\d{0,9}}/
                  var regex_y = /{\d{0,9}[+-]{0,1}row[+-]{0,1}\d{0,9}}/
                  let z = url.match(regex_z)
                  let x = url.match(regex_x)
                  let y = url.match(regex_y)
                  let chengeCoord = (a)=>{
                    if (a.match(/\d{1,9}/g).length == 2) {
                      switch (a.match(/[+-]{1,2}/g)[0]) {
                        case '-':
                          return parseInt(a.match(/\d{1,9}/g)[0]) - parseInt(a.match(/\d{1,9}/g)[1])
                        case '+':
                          return parseInt(a.match(/\d{1,9}/g)[0]) + parseInt(a.match(/\d{1,9}/g)[1])
                        default:
                          break;
                      }
                    } else {
                      return a
                    }
                  }
                  z = chengeCoord(z[0].replace(/level/, TileCoord[0]).replace(/{/, '').replace(/}/, ''))
                  x = chengeCoord(x[0].replace(/col/, TileCoord[1]).replace(/{/, '').replace(/}/, ''))
                  y = chengeCoord(y[0].replace(/row/, TileCoord[2]).replace(/{/, '').replace(/}/, ''))
                  url = url.replace(regex_z, z).replace(regex_x, x).replace(regex_y, y)
                  return url
              }

              var regex_z = /{\d{0,9}[+-]{0,1}z[+-]{0,1}\d{0,9}}/
              var regex_x = /{\d{0,9}[+-]{0,1}x[+-]{0,1}\d{0,9}}/
              var regex_y = /{\d{0,9}[+-]{0,1}y[+-]{0,1}\d{0,9}}/
              let z = url.match(regex_z)
              let x = url.match(regex_x)
              let y = url.match(regex_y)

              let chengeCoord = (a)=>{
                if (a.match(/\d{1,9}/g).length == 2) {
                  switch (a.match(/[+-]{1,2}/g)[0]) {
                    case '-':
                      return parseInt(a.match(/\d{1,9}/g)[0]) - parseInt(a.match(/\d{1,9}/g)[1])
                    case '+':
                      return parseInt(a.match(/\d{1,9}/g)[0]) + parseInt(a.match(/\d{1,9}/g)[1])
                    default:
                      break;
                  }
                } else {
                  return a
                }
              }
              z = chengeCoord(z[0].replace(/z/, TileCoord[0]).replace(/{/, '').replace(/}/, ''))
              x = chengeCoord(x[0].replace(/x/, TileCoord[1]).replace(/{/, '').replace(/}/, ''))
              y = chengeCoord(y[0].replace(/y/, TileCoord[2]).replace(/{/, '').replace(/}/, ''))
              url = url.replace(regex_z, z).replace(regex_x, x).replace(regex_y, y)
              return url
          },
          projection: proj,
          maxZoom: maxZoom,
          minZoom: minZoom,
          tileSize: imageSize
    })
    customSourceCache[purl] = xyz
    return xyz;
  }

  export default BaseLayerSource;

