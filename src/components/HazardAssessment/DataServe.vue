<template>
    <!-- <div style="background: red;height: 98vh;background: #F9F9F9;"> -->
    <div style="background: red;height: calc(98vh - 68px);background: #F9F9F9;">
        <!-- <div>
            <HeaderMenu></HeaderMenu>
        </div> -->
        <div class="container">
            <div class="left">
                <div class="title">
                    <span>{{ $t('dataCatalog.selectType') }}</span>
                </div>
                <div class="choices">
                    <div :class="page == 1? 'choice choice-select' : 'choice' " @click="changePage(1)" >
                        <span>{{ $t('dataCatalog.reports') }}</span>
                    </div>
                    <div :class="page == 2? 'choice choice-select' : 'choice' " @click="changePage(2)">
                        <span>{{ $t('dataCatalog.datasets') }}</span>
                    </div>
                </div>
            </div>
            <div class="right">
                    <div class="right-top">
                        <div class="top-group">
                            <div class="top-group-right">
                                <div class="search-group">
                                    <el-input v-model="searchKeyword" :placeholder="$t('dataCatalog.searchPlaceholder')" @keyup.enter.native="applyFilters"></el-input>
                                    <el-divider direction="vertical"></el-divider>
                                    <el-button type="text" @click="applyFilters">{{ $t('common.search') }}</el-button>
                                </div>
                                <!-- 按研究区筛选 -->
                                <el-select v-model="projectFilter" @change="applyFilters">
                                    <el-option value="all" :label="$t('dataCatalog.allProjects')"></el-option>
                                    <el-option
                                        v-for="key in projectKeys"
                                        :key="key"
                                        :label="$t(`catalog.projects.${key}`)"
                                        :value="key">
                                    </el-option>
                                </el-select>
                                <!-- 按资料类型筛选 -->
                                <el-select v-model="typeFilter" @change="applyFilters">
                                    <el-option value="all" :label="$t('dataCatalog.allTypes')"></el-option>
                                    <el-option
                                        v-for="key in typeKeys"
                                        :key="key"
                                        :label="$t(`dataCatalog.types.${key}`)"
                                        :value="key">
                                    </el-option>
                                </el-select>
                            </div>
                        </div>
                    </div>
                    <div class="right-body">
                        <div class="table-list">
                            <el-table :data="pagedData" style="width:100%" :header-cell-style="{ backgroundColor: '#D9E2ED', color: '#000000', height: '40px' }">
                                <el-table-column width="60px" align="center" :label="$t('table.index')" type="index"></el-table-column>
                                <el-table-column min-width="300px" prop="title" align="left" :label="page == 2 ? $t('dataCatalog.datasetName') : $t('dataCatalog.reportName')"></el-table-column>
                                <el-table-column width="140px" align="center" :label="page == 2 ? $t('dataCatalog.datasetType') : $t('dataCatalog.reportType')">
                                    <template slot-scope="scope">{{ $t(`dataCatalog.types.${scope.row.type}`) }}</template>
                                </el-table-column>
                                <el-table-column width="160px" prop="authors" align="center" :label="$t('dataCatalog.authors')"></el-table-column>
                                <el-table-column width="80px" prop="year" align="center" :label="$t('dataCatalog.year')"></el-table-column>
                                <el-table-column width="150px" prop="institution" align="center" :label="$t('search.institution')"></el-table-column>
                                <el-table-column width="170px" align="center" :label="$t('dataCatalog.project')">
                                    <template slot-scope="scope">{{ $t(`catalog.projects.${scope.row.project}`) }}</template>
                                </el-table-column>
                                <el-table-column width="110px" align="center" :label="$t('dataCatalog.license')">
                                    <template slot-scope="scope">{{ scope.row.license === 'See source' ? $t('dataCatalog.seeSource') : scope.row.license }}</template>
                                </el-table-column>
                                <el-table-column width="140px" align="center" :label="$t('table.actions')">
                                    <template slot-scope="scope">
                                        <div class="cell-inside">
                                            <img
                                            src="@/assets/icon/添加查看@2x.png"
                                            style="height:20px;width:20px;margin-right:4px"
                                            ></img>
                                            <el-button
                                            @click="openSource(scope.row)"
                                            type="text"
                                            >
                                            {{ $t('dataCatalog.openSource') }}
                                            </el-button>
                                        </div>
                                    </template>
                                </el-table-column>
                            </el-table>
                        </div>
                    </div>
                    <div class="right-bottom">
                        <div class="total-tip">
                            {{ $t('dataCatalog.total', { n: total, category: page == 2 ? $t('dataCatalog.datasets') : $t('dataCatalog.reports') }) }}
                        </div>
                        <pagination :currentPage="current" :total="total"></pagination>
                    </div>
            </div>
        </div>
    </div>
</template>
<script>
// import HeaderMenu from "./HeaderMenu.vue"
import pagination from "./pagination.vue"
import { REPORTS, DATASETS } from "@/public/data/catalogdata.js"

export default{
    components: { pagination },
    data(){
        return{
            searchKeyword: '',    //查询关键字
            projectFilter: 'all', //研究区筛选
            typeFilter: 'all',    //资料类型筛选
            current: 1,
            pageSize: 10,
            page: 1,
            searchData: [],
            projectKeys: ['europe', 'vienna', 'centralItaly', 'corinth', 'murcia']
        }
    },
    computed: {
        sourceData() {
            return this.page == 1 ? REPORTS : DATASETS
        },
        // 当前页签下出现过的资料类型
        typeKeys() {
            return [...new Set(this.sourceData.map(item => item.type))]
        },
        total() {
            return this.searchData.length
        },
        pagedData() {
            return this.searchData
        }
    },
    mounted(){
        this.changePage(1)
    },
    methods:{
        changePage(page){
            this.page = page
            this.typeFilter = 'all'
            this.applyFilters()
        },
        // 关键词 + 研究区 + 类型 组合筛选
        applyFilters(){
            this.current = 1
            const keyword = this.searchKeyword.trim().toLowerCase()
            this.searchData = this.sourceData.filter(item => {
                if (this.projectFilter !== 'all' && item.project !== this.projectFilter) return false
                if (this.typeFilter !== 'all' && item.type !== this.typeFilter) return false
                if (!keyword) return true
                const text = [item.title, item.authors, item.institution, item.year,
                    this.$t(`catalog.projects.${item.project}`)].join(' ').toLowerCase()
                return text.includes(keyword)
            })
        },
        // 在新窗口打开原始资料（DOI / 官方页面）
        openSource(row){
            window.open(row.url, '_blank', 'noopener')
        },
        // 分页
        paginationRequestPage(page) {
            this.current = page
        },
    }
}
</script>
<style scoped>
.container{
    height: calc(100% - 86px);
    width: calc(100% - 36px);
    display: flex;
    /* background: #F9F9F9; */
    margin: 18px 18px 0
}
.left{
    height: 148px;
    background: #FFFFFF;
    border-radius: 6px;
    width: 233px;
    /* background: blue */
}
.left .title{
    margin-top: 16px;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 14px;
    color: #777777;
    line-height: 20px;
    text-align: left;
    font-style: normal;
    margin-left: 10px
}
.left .choices{
    margin-left: 10px;
}
.left .choice{
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 16px;
    color: #195392;
    line-height: 22px;
    text-align: left;
    font-style: normal;
    width: 200px;
    height: 36px;
    border-radius: 6px;
    margin-top: 10px;
    padding-left: 10px;
    align-items: center;
    display: flex;
    cursor: pointer

}
.left .choice-select{
    background: #ECF6FF;
}
.right{
    width: calc(100% - 249px);
    margin-left: 16px;
}

.top-group{
    display: flex;
    justify-content: space-between
}
.top-group-right{
    display: flex
}
.top-group-right /deep/.el-input__inner{
    background: #EEEEEE!important;
    border-radius: 6px;
    border: none;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 14px;
    color: #ABABAB;
    line-height: 20px;
    text-align: left;
    font-style: normal;
}
.top-group-right .search-group{
    display: flex;
    width: 450px;
    height: 40px;
    background: #EEEEEE;
    border-radius: 6px;
    align-items: center;
}
.top-group-right .advanced-search{
    width: 124px;
    height: 40px;
    background: #EEEEEE;
    border-radius: 6px;
    border: none;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 16px;
    color: #181818;
    font-style: normal;
}
.top-group-right .search-group .el-button{
    padding: 0 15px 0 8px;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 16px;
    color: #181818;
    letter-spacing: 1px;
    font-style: normal;
}
.top-group-left /deep/.el-button{
    width: 172px;
    height: 40px;
    background: #FFFFFF;
    border-radius: 6px;
    border: 1px solid #E3E3E3;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 16px;
    color: #1F60A7;
    font-style: normal;
}
/* .el-dropdown .el-button{
    margin-left: 20px;
    width: 200px;
    height: 40px;
    background: #EEEEEE;
    border-radius: 6px;
    border: none;
    text-align: left;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 16px;
    color: #181818;
    font-style: normal;
} */
.top-group-right .el-select /deep/.el-input__inner {
    font-size: 16px;
    color: #181818;
}
.el-select{
    margin-left: 20px
}
.table-list{
    height: 100%;
}
.right-body{
    margin-top: 16px;
    /* height: calc(100% - 137px); */
    height: calc(100% - 100px);

}
/* .right-body{
    margin-top: 16px;
    height: calc(100% - 137px);
} */
.el-table{
    height: 100%;
}
.table-list{
    height: 742px
    /* border: 1px solid #FFF; */
}
/deep/.el-table .el-table__cell:first-child .cell {
    padding-left: 0px;
}
/deep/.el-table .cell {
    border: 1px solid #EDEDED;
}
.right .el-table /deep/tr{
    height: 40px;
    background: none;
    border: 1px solid #EDEDED;
}
.right-body{
    margin-top: 16px;
    height: calc(100% - 137px);
}
.right .right-body .table-list .cell-inside{
    display: flex;
    align-items:center;
}
.right .right-body .table-list .cell-inside .el-button{
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 14px;
    color: #000000;
    line-height: 20px;
    text-align: left;
    font-style: normal;
}
.el-table{
    height: 100%;
    background: #F9F9F9;
}
.table-list /deep/ .el-table td.el-table__cell,
.table-list /deep/.el-table th.el-table__cell.is-leaf {
    /* border: none; */
    border: 1px solid #EDEDED;
}
.table-list /deep/ .el-table th.el-table__cell > .cell {
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
}
.table-list /deep/ td,
.table-list /deep/ th {
    height: 40px;
    padding: 0;
    border: none;
    text-align: center;
}
.table-list /deep/ .cell {
    padding: 4px 8px;
    min-height: 40px;
    line-height: 1.4;
    box-sizing: border-box;
    /* 只在词间换行，避免单词被拆开 */
    word-break: normal;
    overflow-wrap: break-word;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    overflow: visible;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 14px;
    color: #000000;
    line-height: 20px;
    text-align: left;
    font-style: normal;
}
.table-list /deep/ .el-table {
    height: calc(100%);
    border: none;
    background: #F9F9F9;
    overflow-x: auto;
}
.table-list /deep/ .el-table .el-table__body-wrapper{
    height: calc(100% - 40px);
    background: #F9F9F9;
    overflow-y: auto;
    /* overflow-y: none */
}
.total-tip{
    position: absolute;
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 14px;
    color: #777777;
    line-height: 20px;
    text-align: left;
    font-style: normal;
}
.right-bottom{
    position: absolute;
    width: calc(100% - 269px);
    display: flex;
    align-items: center;
    bottom: 0
    /* height: 86px */
}
</style>

