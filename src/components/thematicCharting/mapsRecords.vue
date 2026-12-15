<template>
  <div class="m-page">
    <div>
      <el-breadcrumb separator-class="el-icon-arrow-left">
        <!-- params.name 为来源页的路由 ID，显示文字取自 charting.titles -->
        <el-breadcrumb-item :to="{ name: sourcePage }">{{ $t(`charting.titles.${sourcePage}`) }}</el-breadcrumb-item>
        <el-breadcrumb-item>{{ $t('charting.records') }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <div>
      <el-table
        :data="tableData"
        height="650"
        border
        header-cell-style="background-color: rgba(31,96,167,0.15); color: #000000"
        cell-style="background-color: #F9F9F9;"
        style="width: 100%; margin-top: 10px;background-color: #F9F9F9;box-shadow: 1px 8px 5px #EDEDED;">
        <el-table-column
          prop="xh"
          :label="$t('table.index')"
          width="60">
        </el-table-column>
        <el-table-column
          prop="name"
          :label="$t('charting.mapTitle')"
          :show-overflow-tooltip="true">
        </el-table-column>
        <el-table-column
          prop="type"
          width="160"
          :label="$t('charting.mapType')">
        </el-table-column>
        <el-table-column
          width="300"
          :label="$t('charting.extent')">
          <template slot-scope="scope">
            <div class="scopebox">
              <span>{{ scope.row.extent }}</span>
              <div @click="openUplode(scope.$index, scope.row)">{{ $t('charting.viewExtent') }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          prop="unit"
          :label="$t('charting.organisation')">
        </el-table-column>
        <el-table-column
          prop="imgpeople"
          width="150"
          :label="$t('charting.cartographer')">
        </el-table-column>
        <el-table-column
          prop="time"
          :label="$t('charting.mapTime')"
          sortable>
        </el-table-column>
        <el-table-column
          :label="$t('charting.status')"
          width="130">
          <template slot-scope="scope">
            <div class="chartingbox">
              <span v-if="scope.row.num == 2"><img src="@/assets/img/制图中.png" alt="">{{ $t('charting.statusRunning') }}</span>
              <span v-if="scope.row.num == 1"><img src="@/assets/img/已完成.png" alt="">{{ $t('charting.statusDone') }}</span>
              <span v-if="scope.row.num == 3"><img src="@/assets/img/失败.png" alt="">{{ $t('charting.statusFailed') }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('table.actions')" width="220">
          <template slot-scope="scope">
            <div class="btnbox">
              <el-link v-if="scope.row.num == 2" :underline="false" disabled>
                <span  class="operation"><img src="@/assets/img/下载图件禁用.png" alt="">{{ $t('charting.downloadImage') }}</span>
              </el-link>
              <el-link v-if="scope.row.num == 2" :underline="false" disabled>
                <span  class="operation"><img src="@/assets/img/删除禁用.png" alt="">{{ $t('charting.delete') }}</span>
              </el-link>
              <el-link v-if="scope.row.num == 3" :underline="false" disabled>
                <span  class="operation"><img src="@/assets/img/下载图件出图失败.png" alt="">{{ $t('charting.downloadImage') }}</span>
              </el-link>
              <el-link  v-if="scope.row.num == 1" @click="handleEdit(scope.$index, scope.row)" :underline="false" type="primary">
                <span  class="operation"><img src="@/assets/img/下载图件.png" alt="">{{ $t('charting.downloadImage') }}</span>
              </el-link>
              <el-link  v-if="scope.row.num == 1 || scope.num == 3"  @click="openUplode(scope.$index, scope.row)" :underline="false" type="danger">
                <span  class="operation"><img src="@/assets/img/删除.png" alt="">{{ $t('charting.delete') }}</span>
              </el-link>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="pagination">
      <span>{{ $t('charting.totalProduced', { n: tableData.length, title: $t(`charting.titles.${sourcePage}`) }) }}</span>
      <el-pagination
        background
        :current-page="currentPage"
        @current-change="handleCurrentChange"
        layout="prev, pager, next, jumper"
        :total="totalCount">
      </el-pagination>
    </div>
  </div>
</template>
<script>
export default{
  data(){
      return{
         form: {},
         // 示例记录（演示用）
         rows: [
          { xh: '1', num: 1 },
          { xh: '2', num: 2 },
          { xh: '3', num: 3 },
          { xh: '4', num: 1 },
          { xh: '5', num: 3 }
         ]
      }
  },
  computed: {
    // 来源页路由 ID（刷新后 params 丢失时默认活动断层制图）
    sourcePage() {
      return this.$route.params.name || 'activeFaultSurvey'
    },
    // 示例记录文字随语言切换
    tableData() {
      return this.rows.map(row => ({
        ...row,
        name: this.$t('charting.sampleMapName'),
        type: this.$t('charting.types.seismotectonic'),
        extent: this.$t('catalog.projects.vienna'),
        unit: this.$t('thematic.sampleInstitution'),
        imgpeople: this.$t('charting.sampleUser'),
        time: '2024-02-09 14:30'
      }))
    }
  },
  created() {
    
  },
  mounted() {
  },
  methods:{
  }
}
</script>
<style scoped>
.m-page{
  z-index: 1;
  position: absolute;
  width: 100%;
  min-width: 800px;
  min-height: calc(100% - 68px);
  padding: 20px;
  top: 68px;
}
.scopebox{
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.scopebox > div{
  width: 60px;
  height: 24px;
  font-size: 12px;
  color: #0054A0;
  background-color: #EEF4FF;
  text-align: center;
  line-height: 24px;
}
.chartingbox{
  font-size: 14px;
  color: #000000;
}
.chartingbox > span{
  display: flex;
  align-items: center;
}
.chartingbox > span > img{
  width: 20px;
  height: 20px;
  margin-right: 10px;
}
.btnbox{
  display: flex;
}
.operation{
  display: flex;
  align-items: center;
  margin-right: 20px;
}
.operation > img{
  width: 20px;
  height: 20px;
  margin-right: 8x;
}
.pagination{
  display: flex;
  position: relative;
  bottom: -40px;
}
</style>
<style>
.el-table__body tr:hover > td{
  background: rgba(0,84,160,0.06) !important;
}

.el-pagination{
  margin-left: 30%;
}
.el-pagination.is-background .el-pager li:not(.disabled).active{
  background-color: #005BA3 !important;
}
</style>

