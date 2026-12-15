<template>
    <div class="trigger-details">
        <div class="headerr">
            <span>{{ $t('output.detailTitle') }}</span>
            <div class="right">
                <i class="el-icon-delete-solid" style="margin-right: 10px"></i>
                <span>{{ $t('output.deleteRecord') }}</span>
            </div>
        </div>
        <div class="main-top">
            <div class="left">
                <div class="info-item">
                    <span class="title">{{ $t('emergency.nameColon') }}</span>
                    <span>{{ $t('output.sampleName') }}</span>
                </div>
                <div class="info-item">
                    <span class="title">{{ $t('emergency.magColon') }}</span>
                    <span>3.8</span>
                </div>
                <div class="info-item">
                    <span class="title">{{ $t('emergency.timeColon') }}</span>
                    <span>2024-1-23 02:09:34</span>
                </div>
                <div class="info-item">
                    <span class="title">{{ $t('emergency.epicentreColon') }}</span>
                    <span>16.4000, 48.0500</span>
                </div>
                <div class="info-item">
                    <span class="title">{{ $t('emergency.depthColon') }}</span>
                    <span>10</span>
                </div>
                <div class="info-item">
                    <span class="title">{{ $t('emergency.refLocationColon') }}</span>
                    <span>{{ $t('catalog.projects.vienna') }}</span>
                </div>
                <div class="info-item">
                    <span class="title">{{ $t('emergency.typeColon') }}</span>
                    <span>{{ $t('output.filter.test') }}</span>
                </div>
                <div class="info-item">
                    <span class="title">{{ $t('output.statusColon') }}</span>
                    <span>{{ $t('output.success') }}</span>
                </div>
            </div>
            <div class="right">
                <img class="img-big" src="@/assets/img/地形图.jpg"></img>
            </div>
        </div>
        <el-divider></el-divider>
        <div class="main-bottom">
            <div class="bottom-top">
                <span>{{ $t('output.content') }}</span>
                <div class="right">
                    <i class="el-icon-picture"></i>
                    <span>{{ $t('output.download') }}</span>
                </div>
            </div>
            <div class="bottom-down">
                <span class="title">{{ $t('output.mapsColon') }}</span>
                <div class="pics">
                    <div class="line" style="margin-top: 24px;">
                        <div style="display: flex;flex-direction: column;">
                            <div class="pic-background" style="margin-left: 0;">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                        <div class="box">
                            <div class="pic-background">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                        <div class="box">
                            <div class="pic-background">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                        <div class="box">
                            <div class="pic-background">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                        <div class="box">
                            <div class="pic-background">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                        <div class="box">
                            <div class="pic-background">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                        <div class="box">
                            <div class="pic-background">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                        <div class="box">
                            <div class="pic-background">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                    </div>
                    <div class="line">
                        <div style="display: flex;flex-direction: column;">
                            <div class="pic-background" style="margin-left: 0;">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                        <div class="box">
                            <div class="pic-background">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                        <div class="box">
                            <div class="pic-background">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                        <div class="box">
                            <div class="pic-background">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                        <div class="box">
                            <div class="pic-background">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                        <div class="box">
                            <div class="pic-background">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                        <div class="box">
                            <div class="pic-background">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                        <div class="box">
                            <div class="pic-background">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                    </div>
                    <div class="line">
                        <div style="display: flex;flex-direction: column;">
                            <div class="pic-background" style="margin-left: 0;">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                        <div class="box">
                            <div class="pic-background">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                        <div class="box">
                            <div class="pic-background">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                        <div class="box">
                            <div class="pic-background">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                        <div class="box">
                            <div class="pic-background">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                        <div class="box">
                            <div class="pic-background">
                                <img class="img" src="@/assets/img/地形图.jpg"></img>
                            </div>
                            <span style="margin-top: 8px">{{ $t('output.schoolMap') }}</span>
                        </div>
                    </div>
                </div>
            </div>
            <div class="output-report">
                <span class="title">{{ $t('output.reportsColon') }}</span>
                <div class="report">
                    <span>{{ $t('output.fileDecisionDocx') }}</span>
                    <span>{{ $t('output.fileDecisionPptx') }}</span>
                    <span>{{ $t('output.fileTowns') }}</span>
                </div>
            </div>
            
        </div>
    </div>
</template>
<style scoped>
.trigger-details{
    width: 100%
}
.trigger-details .headerr{
    display: flex;
    justify-content: space-between;
    font-family: PingFangSC, PingFang SC;
    font-weight: 600;
    font-size: 24px;
    color: #181818;
    line-height: 33px;
    text-align: left;
    font-style: normal;
    margin-bottom: 12px
}
.trigger-details .headerr .right{
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 14px;
    color: #303030;
    line-height: 20px;
    text-align: left;
    font-style: normal;
    cursor: pointer
}
.trigger-details .main-top{
    display: flex;
    justify-content: space-between;
    align-items: center
}
.trigger-details .main-top .right .img-big{
    width: 314px;
    height: 314px;
}
.trigger-details .main-top .left .info-item{
    margin-top: 16px
}
.trigger-details .main-top .left .info-item .title{
    font-family: PingFangSC, PingFang SC;
    font-weight: 600;
    font-size: 18px;
    color: #181818;
    line-height: 25px;
    text-align: left;
    font-style: normal;
}
.trigger-details .main-top .left .info-item span{
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 18px;
    color: #181818;
    line-height: 25px;
    text-align: left;
    font-style: normal;
}
.trigger-details .main-bottom .bottom-top{
    display: flex;
    justify-content: space-between;
    font-family: PingFangSC, PingFang SC;
    font-weight: 600;
    font-size: 20px;
    color: #181818;
    line-height: 28px;
    text-align: left;
    font-style: normal;
    margin-bottom: 23px
}
.trigger-details .main-bottom .bottom-top .right{
    background: #E6F0F9;
    border-radius: 6px;
    font-family: PingFangSC, PingFang SC;
    font-weight: 600;
    font-size: 16px;
    color: #1F60A7;
    line-height: 22px;
    text-align: left;
    font-style: normal;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 140px;
    height: 28px;
}
.trigger-details .main-bottom .title{
    font-family: PingFangSC, PingFang SC;
    font-weight: 600;
    font-size: 18px;
    color: #181818;
    line-height: 25px;
    text-align: left;
    font-style: normal;
}
.trigger-details .main-bottom .right i{
    width: 15px;
    height: 14px;
    margin-right: 7px
}
.trigger-details .main-bottom .pics{
    display: flex;
    flex-direction: column
}
.trigger-details  .line{
    display: flex;
    margin-bottom: 20px;
}
.trigger-details .main-bottom .line span{
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 12px;
    color: #000000;
    line-height: 17px;
    text-align: center;
    font-style: normal;
}
.trigger-details .main-bottom .box{
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-left: 29px;
}
.trigger-details .main-bottom .pic-background{
    width: 96px;
    height: 84px;
    background: #FFFFFF;
    border-radius: 6px;
    border: 1px solid #E6E6E6;
    display: flex;
    align-items: center;
    text-align: center;
}
.trigger-details .main-bottom .img{
    width: 90px;
    height: 64px;
    margin: 0 auto;
}
.trigger-details .main-bottom .mini-title{
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 18px;
    color: #181818;
    line-height: 25px;
    text-align: left;
    font-style: normal;
}
.output-report .report{
    display: flex;
    flex-direction: column;
}
.output-report span{

}
.output-report .report span{
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 18px;
    color: #014FD9;
    line-height: 25px;
    text-align: left;
    font-style: normal;
    margin-top: 16px
}
</style>
