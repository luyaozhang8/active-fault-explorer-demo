<template>
    <area-history v-if="picker7 == 1"></area-history>
    <div v-else class="area-retrieval">
        <div class="title">
            <span>{{ $t('damage.area.title') }}</span>
            <div class="history" @click="showHistory()">
                <img style="margin-right: 10px" src="@/assets/img/计算记录.png"></img>
                <span style="font-size:16px">{{ $t('damage.records') }}</span>
            </div>
        </div>
        <div class="title-s">
            <img src="@/assets/icon/检索方式@2x.png"></img>
            <span>{{ $t('damage.area.method') }}</span>
        </div>
        <div class="groups">
            <el-radio v-model="radio">{{ $t('damage.area.buffer') }}</el-radio>
            <div class="group">
                <div class="group-a">
                    <div class="a-item" style="margin-right: 20px" @click="changeHcq(1)">
                        <img :src="hcq == 1 ? require('@/assets/icon/点缓冲区选中状态@2x.png') : require('@/assets/icon/点缓冲区未选中状态@2x.png')"></img>
                        <span :style=" hcq == 1 ? 'color: #0054A0' : 'color: #181818;'">{{ $t('tools.pointBuffer') }}</span>
                    </div>
                    <div class="a-item" @click="changeHcq(2)">
                        <img :src="hcq == 2 ? require('@/assets/icon/线缓冲区选中状态@2x.png') : require('@/assets/icon/线缓冲区未选中状态@2x.png')"></img>
                        <span :style=" hcq == 2 ? 'color: #0054A0' : 'color: #181818;'">{{ $t('tools.lineBuffer') }}</span>
                    </div>
                </div>
                <div class="group-b">
                    <div class="b-item">
                        <!-- <div style="display: flex;justify-content: space-between;align-items: center"> -->
                            <span>{{ $t('damage.area.pointCoords') }}</span>
                            <!-- <span style="margin-right: 10px;color: #0344D2;font-size: 14px;cursor: pointer">示例</span> -->
                        <!-- </div> -->
                        <el-input style="margin: 10px 10px 16px 0" :placeholder="$t('damage.area.coordsPlaceholder')"></el-input>
                    </div>
                    <div class="b-item">
                        <span>{{ $t('damage.area.bufferDistance') }}</span>
                        <el-input style="margin: 10px 0 16px" :placeholder="$t('damage.area.enterBufferDistance')"></el-input>
                    </div>
                </div>
                <div class="group-c">
                    <el-radio-group v-model="radioo">
                        <el-radio :label="1">{{ $t('damage.area.admin') }}</el-radio>
                        <el-radio :label="2">{{ $t('damage.area.custom') }}</el-radio>
                        <el-radio :label="3">{{ $t('damage.area.shakemap') }}</el-radio>
                    </el-radio-group>
                </div>
            </div>
        </div>
        <div class="title-s">
            <img src="@/assets/icon/检索内容@2x.png"></img>
            <span>{{ $t('damage.area.content') }}</span>
        </div>
        <el-checkbox-group v-model="checkList">
            <el-checkbox label="population">{{ $t('damage.area.population') }}</el-checkbox>
            <el-checkbox label="economic">{{ $t('damage.area.economic') }}</el-checkbox>
            <el-checkbox label="buildings">{{ $t('damage.area.buildings') }}</el-checkbox>
        </el-checkbox-group>
        <div class="buttons">
            <el-button>{{ $t('damage.area.query') }}</el-button>
            <el-button>{{ $t('damage.area.queryCompute') }}</el-button>
        </div>
    </div>
</template>
<script>
import { mapGetters, mapActions } from "vuex"
import AreaHistory from "./AreaHistory.vue"


export default{
    components: { AreaHistory },
    data(){
        return{
            radio: 1,
            radioo: null,
            checkList: [],
            hcq: 1,
        }
    },
    computed: {
        ...mapGetters({
            picker7: "picker/picker7",
            
        })
    },
    methods:{
        ...mapActions({
            changepicker7: "picker/changepicker7",
        }),
        showHistory(){
            console.log(666666)
            this.changepicker7(1)
            console.log(this.picker7)
            // this.historyShow = true
        },
        changeHcq(hcq){
            this.hcq = hcq
        }
    }
}
</script>
<style scoped>
.area-retrieval{
    display: flex;
    flex-direction: column;
    padding: 12px 16px 0 8px;
    /* 宽度随屏幕自适应 */
    width: clamp(440px, 34vw, 600px);
    flex-shrink: 0;
    box-sizing: border-box;
}
.area-retrieval .title{
    display: flex;
    justify-content: space-between;
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 20px;
    color: #000000;
    line-height: 28px;
    text-align: left;
    font-style: normal;
    margin-bottom: 25px
}
.area-retrieval .title .history{
    display: flex;
    align-items: center;
    cursor: pointer
}
.area-retrieval .title .history img,.area-retrieval .title-s img{
    width: 24px;
    height: 24px;
}
.area-retrieval .title-s{
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 18px;
    color: #181818;
    line-height: 25px;
    text-align: left;
    font-style: normal;
    display: flex;
    align-items: center;
    margin-bottom: 18px
}
.area-retrieval .groups{
    display: flex;
    flex-direction: column
}
.area-retrieval .groups .group{
    display: flex;
    flex-direction: column;
    margin-top: 6px
}
.area-retrieval .groups .group-a, .group-b{
    margin-left: 24px
}
.area-retrieval .groups .group .group-a{
    display: flex;
    margin-bottom: 14px
    
}
.area-retrieval .groups .group .a-item{
    display: flex;
    flex-direction: column;
    align-items: center;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 14px;
    cursor: pointer
}
.area-retrieval .groups .group .group-a img{
    height: 24px;
    width: 24px;
    margin-bottom: 8px
}
.area-retrieval .groups .group .group-b{
    display: flex;
    /* 输入框按面板宽度平分，避免溢出 */
    gap: 10px;
    margin-right: 16px;
}
.area-retrieval .groups .group .group-b .b-item{
    flex: 1;
    min-width: 0;
}
.area-retrieval .groups .group .group-b .b-item .el-input{
    margin-right: 0 !important;
}
.area-retrieval .groups .group .group-b /deep/.el-input__inner{
    width: 100%;
    height: 40px;
    background: #F9F9F9;
    border-radius: 6px;
    border: 1px solid #CCCCCC;
}
.area-retrieval .groups .group-c .el-radio-group{
    display: flex;
    flex-direction: column
}
.area-retrieval .buttons{
    display: flex;
    justify-content: center
}
.area-retrieval .buttons .el-button{
    width: 240px;
    height: 40px;
    background: #ECECEC;
    border-radius: 6px;
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 16px;
    color: #CCCCCC;
    text-align: center;
    font-style: normal;
    border: none
}
/* checkbox */
.area-retrieval .el-checkbox-group {
    display: flex;
    flex-direction: column
}
.area-retrieval .el-checkbox {
    margin-bottom: 20px;
    font-family: SourceHanSansCN, SourceHanSansCN;
    font-weight: 400;
    font-size: 16px;
    color: #181818;
    text-align: left;
    font-style: normal;
}
/* .area-retrieval /deep/.el-checkbox__inner /deep/.is_checked{
    background: #0054A0;
    border: 2px solid #0054A0;
} */
/deep/.el-checkbox__input.is-checked .el-checkbox__inner, .el-checkbox__input.is-indeterminate .el-checkbox__inner {
    background-color: #0054A0!important;
    border-color: #0054A0!important;
}
/deep/.el-checkbox__input.is-checked+.el-checkbox__label {
    color: #0054A0
}
/* radio */
.el-radio{
    color: #606266;
    font-weight: 500;
    /* line-height: 1; */
    cursor: pointer;
    white-space: nowrap;
    outline: 0;
    margin-right: 30px; 
    margin-bottom: 16px;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 16px;
    color: #181818;
    line-height: 22px;
    text-align: left;
    font-style: normal;
}
/deep/.el-radio__input.is-checked .el-radio__inner {
    border-color: #0054A0!important;
    background: #0054A0!important;
}
/deep/.el-radio__input.is-checked+.el-radio__label {
    color: #0054A0
}
</style>